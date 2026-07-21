import { google } from "googleapis";
import ClassroomConnection from "../models/ClassroomConnection.js";
import Course from "../models/Course.js";
import Task from "../models/Task.js";
import { encryptToken, decryptToken } from "../utils/encryption.js";

export const CLASSROOM_SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  // Reading coursework needs different scopes depending on the caller's role
  // in a given course: ".me" covers a student's own assigned work, while
  // ".students" is required for a teacher to list coursework in a course
  // they own. Both are requested so sync works regardless of role.
  "https://www.googleapis.com/auth/classroom.coursework.me.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.students.readonly",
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

/**
 * Pulls active courses + the student's own coursework from Google Classroom
 * and upserts them as Course docs / Task docs (source: 'classroom').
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

    for (const course of courses) {
      await Course.findOneAndUpdate(
        { user: userId, classroomCourseId: course.id },
        {
          $set: {
            name: course.name,
            section: course.section || "",
            room: course.room || "",
            courseState: course.courseState,
            lastSyncedAt: new Date(),
          },
        },
        { upsert: true }
      );

      const workRes = await classroom.courses.courseWork.list({ courseId: course.id, courseWorkStates: ["PUBLISHED"] });
      const courseWork = workRes.data.courseWork || [];

      for (const item of courseWork) {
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

        await Task.findOneAndUpdate(
          { user: userId, classroomAssignmentId: item.id },
          {
            $set: {
              title: item.title,
              description: item.description || "",
              subject: course.name,
              dueDate,
              source: "classroom",
              classroomAssignmentId: item.id,
              classroomCourseName: course.name,
            },
            $setOnInsert: { status: "todo", priority: "medium" },
          },
          { upsert: true }
        );
        importedCount += 1;
      }
    }

    connection.lastSyncedAt = new Date();
    connection.lastSyncError = "";
    await connection.save();

    return { synced: true, courseCount: courses.length, assignmentCount: importedCount };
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
