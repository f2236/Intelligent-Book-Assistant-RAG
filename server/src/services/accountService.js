import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import Notification from "../models/Notification.js";
import Session from "../models/Session.js";
import ClassroomConnection from "../models/ClassroomConnection.js";
import Course from "../models/Course.js";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import User from "../models/User.js";

/**
 * Deletes every document owned by a user — tasks, goals, notifications,
 * sessions, Classroom connection/courses, and outstanding auth tokens —
 * then the user itself. Shared by self-service account deletion and
 * admin-initiated student deletion so the two can't drift apart.
 */
export async function cascadeDeleteUser(userId) {
  await Promise.all([
    Task.deleteMany({ user: userId }),
    Goal.deleteMany({ user: userId }),
    Notification.deleteMany({ user: userId }),
    Session.deleteMany({ user: userId }),
    ClassroomConnection.deleteOne({ user: userId }),
    Course.deleteMany({ user: userId }),
    EmailVerificationToken.deleteMany({ user: userId }),
    PasswordResetToken.deleteMany({ user: userId }),
  ]);

  await User.deleteOne({ _id: userId });
}
