import cron from "node-cron";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import Session from "../models/Session.js";

/** Run one explicit cleanup pass. */
export async function runTokenCleanup() {
  const now = new Date();
  const [verifications, resets, sessions] = await Promise.all([
    EmailVerificationToken.deleteMany({ expiresAt: { $lt: now } }),
    PasswordResetToken.deleteMany({ expiresAt: { $lt: now } }),
    Session.deleteMany({ $or: [{ expiresAt: { $lt: now } }, { revokedAt: { $ne: null } }] }),
  ]);
  const result = { verifications: verifications.deletedCount, resets: resets.deletedCount, sessions: sessions.deletedCount };
  console.log(`[Cron] Token cleanup: removed ${result.verifications} verification, ${result.resets} reset, ${result.sessions} session token(s)`);
  return result;
}

export function scheduleTokenCleanup() {
  const expression = process.env.TOKEN_CLEANUP_CRON || "0 3 * * *";
  cron.schedule(expression, () => runTokenCleanup().catch((error) => console.error("[Cron] Token cleanup failed:", error.message)));
  console.log(`[Cron] Token cleanup scheduled (${expression})`);
}
