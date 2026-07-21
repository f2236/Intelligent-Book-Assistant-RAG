import cron from "node-cron";
import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import Session from "../models/Session.js";

/**
 * MongoDB TTL indexes already expire these documents in the background, but
 * that sweep runs on its own schedule (up to ~60s late) and doesn't clear
 * revoked-but-not-yet-expired sessions. This job gives an explicit, testable
 * cleanup pass on a predictable schedule.
 */
export function scheduleTokenCleanup() {
  const expression = process.env.TOKEN_CLEANUP_CRON || "0 3 * * *";

  cron.schedule(expression, async () => {
    const now = new Date();
    const [verifications, resets, sessions] = await Promise.all([
      EmailVerificationToken.deleteMany({ expiresAt: { $lt: now } }),
      PasswordResetToken.deleteMany({ expiresAt: { $lt: now } }),
      Session.deleteMany({ $or: [{ expiresAt: { $lt: now } }, { revokedAt: { $ne: null } }] }),
    ]);

    console.log(
      `[Cron] Token cleanup: removed ${verifications.deletedCount} verification, ` +
        `${resets.deletedCount} reset, ${sessions.deletedCount} session token(s)`
    );
  });

  console.log(`[Cron] Token cleanup scheduled (${expression})`);
}
