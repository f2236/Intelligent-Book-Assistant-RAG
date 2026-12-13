import { google } from "googleapis";
import ClassroomConnection from "../models/ClassroomConnection.js";
import Course from "../models/Course.js";
import Task from "../models/Task.js";
import Notification from "../models/Notification.js";
import { encryptToken, decryptToken } from "../utils/encryption.js";

export const CLASSROOM_SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  // Reading coursework needs different scopes depending on the caller's role
  // in a given course: ".me" covers a student's own assigned work, while
  // ".students" is required for a teacher to list coursework in a course
  // they own. Both are requested so sync works regardless of role.
  "https://www.googleapis.com/auth/classroom.coursework.me.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.students.readonly",
  // Real submission/grade status ("turned in", "graded", "missing") — this is
  // what turns Classroom sync from a read-only mirror into something a
  // student can actually act on.
  "https://www.googleapis.com/auth/classroom.student-submissions.me.readonly",
  "https://www.googleapis.com/auth/classroom.announcements.readonly",
  "https://www.googleapis.com/auth/userinfo.email",
];

function getOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CLASSROOM_CALLBACK_URL
  );
}

export function getClassroomAuthUrl(state) {
  const client = getOAuthClient();
  return client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: CLASSROOM_SCOPES,
    state,
  });
}

export async function exchangeCodeForTokens(code) {
  const client = getOAuthClient();
  const { tokens } = await client.getToken(code);
  return tokens;
}

async function getAuthorizedClientForUser(userId) {
  const connection = await ClassroomConnection.findOne({ user: userId }).select(
    "+accessTokenEnc +refreshTokenEnc"
  );
  if (!connection || connection.status !== "connected") return null;

  const client = getOAuthClient();
  client.setCredentials({
    access_token: decryptToken(connection.accessTokenEnc),
    refresh_token: decryptToken(connection.refreshTokenEnc),
  });

  client.on("tokens", async (tokens) => {
    if (tokens.access_token) connection.accessTokenEnc = encryptToken(tokens.access_token);
    if (tokens.refresh_token) connection.refreshTokenEnc = encryptToken(tokens.refresh_token);
    await connection.save();
  });

  return { client, connection };
}

export async function saveConnection(userId, tokens, googleEmail) {
  const update = {
    accessTokenEnc: encryptToken(tokens.access_token),
    scopes: CLASSROOM_SCOPES,
    googleEmail: googleEmail || "",
    status: "connected",
    lastSyncError: "",
  };
  if (tokens.refresh_token) update.refreshTokenEnc = encryptToken(tokens.refresh_token);

  const connection = await ClassroomConnection.findOneAndUpdate(
    { user: userId },
    { $set: update, $setOnInsert: { user: userId } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).select("+accessTokenEnc +refreshTokenEnc");

  if (!connection.refreshTokenEnc) {
    throw new Error(
      "Google did not return a refresh token. Disconnect and reconnect with prompt=consent to grant offline access."
    );
  }

  return connection;
}

export async function disconnectClassroom(userId) {
  await ClassroomConnection.deleteOne({ user: userId });
  await Course.deleteMany({ user: userId });
}

/** Maps Google's submission state + grade fields to our simplified badge states. */
function mapSubmission(submission) {
  if (!submission) return { state: "unknown", grade: null, late: false };
  const late = Boolean(submission.late);

  if (submission.assignedGrade != null) {
    return { state: "graded", grade: submission.assignedGrade, late };
  }
  if (submission.state === "TURNED_IN") return { state: "turned_in", grade: null, late };
  if (submission.state === "RETURNED") return { state: "returned", grade: null, late };
  if (["NEW", "CREATED", "RECLAIMED_BY_STUDENT"].includes(submission.state)) {
    return { state: "not_submitted", grade: null, late };
  }
  return { state: "unknown", grade: null, late };
}

async function fetchSubmissionForItem(classroom, courseId, courseWorkId) {
  try {
    const res = await classroom.courses.courseWork.studentSubmissions.list({
      courseId,
      courseWorkId,
      userId: "me",
    });
    return mapSubmission(res.data.studentSubmissions?.[0]);
  } catch {
    // Missing scope (pre-reconnect), not a student on this coursework, etc.
    // Non-fatal — the assignment still imports, just without a submission badge.
    return { state: "unknown", grade: null, late: false };
  }
}

/**
 * Pulls active courses + coursework from Google Classroom and upserts them
 * as Course docs / Task docs (source: 'classroom'), including the real
 * submission/grade status and a deep link back to the assignment.
 */
export async function syncClassroomForUser(userId) {
  const authorized = await getAuthorizedClientForUser(userId);
  if (!authorized) return { synced: false, reason: "not-connected" };

  const { client, connection } = authorized;
  const classroom = google.classroom({ version: "v1", auth: client });

  try {
    // A Google account can hold courses as a student, a teacher, or both —
    // fetch both relationships and merge so nothing is missed depending on
    // how the signed-in account actually uses Classroom.
    const [asStudent, asTeacher] = await Promise.all([
      classroom.courses.list({ studentId: "me", courseStates: ["ACTIVE"] }),
      classroom.courses.list({ teacherId: "me", courseStates: ["ACTIVE"] }),
    ]);

    const courseMap = new Map();
    for (const course of [...(asStudent.data.courses || []), ...(asTeacher.data.courses || [])]) {
      courseMap.set(course.id, course);
    }
    const courses = [...courseMap.values()];

    let importedCount = 0;
    const newlyImported = [];

    for (const course of courses) {
      await Course.findOneAndUpdate(
        { user: userId, classroomCourseId: course.id },
        {
          $set: {
            name: course.name,
            section: course.section || "",
            room: course.room || "",
            courseState: course.courseState,
            alternateLink: course.alternateLink || "",
            lastSyncedAt: new Date(),
          },
        },
        { upsert: true }
      );

      const workRes = await classroom.courses.courseWork.list({ courseId: course.id, courseWorkStates: ["PUBLISHED"] });
      const courseWork = workRes.data.courseWork || [];

      const submissions = await Promise.all(
        courseWork.map((item) => fetchSubmissionForItem(classroom, course.id, item.id))
      );

      for (let i = 0; i < courseWork.length; i++) {
        const item = courseWork[i];
        const submission = submissions[i];

        const dueDate = item.dueDate
          ? new Date(
              Date.UTC(
                item.dueDate.year,
                (item.dueDate.month || 1) - 1,
                item.dueDate.day || 1,
                item.dueTime?.hours || 23,
                item.dueTime?.minutes || 59
              )
            )
          : null;

        const existed = await Task.exists({ user: userId, classroomAssignmentId: item.id });

        // `status` must only ever appear in ONE of $set / $setOnInsert per
        // update — Mongo rejects an update document that touches the same
        // path via two operators, even if only one would apply at runtime.
        const setFields = {
          title: item.title,
          description: item.description || "",
          subject: course.name,
          dueDate,
          source: "classroom",
          classroomAssignmentId: item.id,
          classroomCourseName: course.name,
          classroomLink: item.alternateLink || "",
          classroomMaxPoints: item.maxPoints ?? null,
          classroomSubmissionState: submission.state,
          classroomGrade: submission.grade,
          classroomLate: submission.late,
        };
        const setOnInsertFields = { priority: "medium" };

        if (submission.state === "turned_in" || submission.state === "graded") {
          setFields.status = "done";
          setFields.completedAt = new Date();
        } else {
          setOnInsertFields.status = "todo";
        }

        const task = await Task.findOneAndUpdate(
          { user: userId, classroomAssignmentId: item.id },
          { $set: setFields, $setOnInsert: setOnInsertFields },
          { upsert: true, new: true }
        );

        if (!existed) newlyImported.push(task);
        importedCount += 1;
      }
    }

    connection.lastSyncedAt = new Date();
    connection.lastSyncError = "";
    await connection.save();

    if (newlyImported.length > 0) {
      const courseNames = [...new Set(newlyImported.map((t) => t.classroomCourseName))];
      await Notification.create({
        user: userId,
        type: "classroom-sync",
        title: `${newlyImported.length} new assignment${newlyImported.length === 1 ? "" : "s"} imported`,
        message: `From ${courseNames.slice(0, 3).join(", ")}${courseNames.length > 3 ? ", and more" : ""}`,
      });
    }

    return { synced: true, courseCount: courses.length, assignmentCount: importedCount, newCount: newlyImported.length };
  } catch (err) {
    // A failed sync doesn't necessarily mean the OAuth connection itself is
    // broken (e.g. a transient API error, or a scope gap on one call) — keep
    // `connected` true so the UI still shows the account as linked, and just
    // surface the error message. Only an actual auth failure should ever
    // require reconnecting.
    connection.lastSyncError = err.response?.data?.error?.message || err.message;
    await connection.save();
    throw err;
  }
}
