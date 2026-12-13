import crypto from "node:crypto";
import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import Feedback from "../models/Feedback.js";
import { ApiError } from "../utils/ApiError.js";
import { revokeAllSessions } from "../services/tokenService.js";
import { cascadeDeleteUser } from "../services/accountService.js";

function generateTempPassword() {
  // Readable-ish, satisfies the same policy as self-service passwords
  // (8+ chars, at least one digit) without relying on an email to deliver it.
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789";
  let password = "";
  for (let i = 0; i < 10; i++) {
    password += chars[crypto.randomInt(chars.length)];
  }
  return password;
}

export const listStudents = asyncHandler(async (req, res) => {
  const students = await User.find({ role: "student" }).sort({ createdAt: -1 }).lean();
  const studentIds = students.map((s) => s._id);

  const [taskCounts, goalCounts] = await Promise.all([
    Task.aggregate([
      { $match: { user: { $in: studentIds } } },
      {
        $group: {
          _id: "$user",
          total: { $sum: 1 },
          completed: { $sum: { $cond: [{ $eq: ["$status", "done"] }, 1, 0] } },
        },
      },
    ]),
    Goal.aggregate([{ $match: { user: { $in: studentIds } } }, { $group: { _id: "$user", total: { $sum: 1 } } }]),
  ]);
  const taskCountsByUser = new Map(taskCounts.map((c) => [c._id.toString(), c]));
  const goalCountsByUser = new Map(goalCounts.map((c) => [c._id.toString(), c.total]));

  const data = students.map((s) => {
    const counts = taskCountsByUser.get(s._id.toString());
    return {
      id: s._id,
      name: s.name,
      email: s.email,
      avatarUrl: s.avatarUrl,
      authProvider: s.authProvider,
      isActive: s.isActive,
      isEmailVerified: s.isEmailVerified,
      university: s.university || "",
      bio: s.bio || "",
      timezone: s.timezone || "UTC",
      lastLoginAt: s.lastLoginAt || null,
      createdAt: s.createdAt,
      taskCount: counts?.total || 0,
      completedTaskCount: counts?.completed || 0,
      goalCount: goalCountsByUser.get(s._id.toString()) || 0,
    };
  });

  res.json({ success: true, data: { students: data } });
});

async function findStudentOr404(id) {
  const student = await User.findOne({ _id: id, role: "student" });
  if (!student) throw ApiError.notFound("Student not found");
  return student;
}

export const setStudentActive = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);

  student.isActive = req.body.isActive;
  await student.save();

  if (!student.isActive) {
    await revokeAllSessions(student._id);
  }

  res.json({ success: true, data: { student: student.toPublicJSON() } });
});

export const verifyStudentEmail = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);

  student.isEmailVerified = true;
  await student.save();

  res.json({ success: true, data: { student: student.toPublicJSON() } });
});

/**
 * Issues a new random password for a student and returns it once in the
 * response — there's no outbound email to deliver it through, so the admin
 * relays it directly. All of the student's existing sessions are revoked.
 */
export const resetStudentPassword = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);
  if (student.authProvider !== "local") {
    throw ApiError.badRequest("This student signs in with Google and has no password to reset");
  }

  const tempPassword = generateTempPassword();
  student.passwordHash = await bcrypt.hash(tempPassword, 12);
  await student.save();
  await revokeAllSessions(student._id);

  res.json({ success: true, data: { temporaryPassword: tempPassword } });
});

export const deleteStudent = asyncHandler(async (req, res) => {
  const student = await findStudentOr404(req.params.id);

  await cascadeDeleteUser(student._id);

  res.json({ success: true, message: "Student account deleted" });
});

export const listFeedback = asyncHandler(async (_req, res) => {
  const feedback = await Feedback.find().populate("user", "name email").sort({ createdAt: -1 }).limit(200).lean();
  res.json({ success: true, data: { feedback } });
});
