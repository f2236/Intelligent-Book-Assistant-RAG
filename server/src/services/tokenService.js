import EmailVerificationToken from "../models/EmailVerificationToken.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import Session from "../models/Session.js";
import { generateRawToken, hashToken } from "../utils/encryption.js";
import { refreshTokenExpiryDate } from "../utils/tokens.js";

const HOUR = 60 * 60 * 1000;

export async function createEmailVerificationToken(userId) {
  const raw = generateRawToken();
  await EmailVerificationToken.create({
    user: userId,
    tokenHash: hashToken(raw),
    expiresAt: new Date(Date.now() + 24 * HOUR),
  });
  return raw;
}

export async function consumeEmailVerificationToken(rawToken) {
  const record = await EmailVerificationToken.findOneAndDelete({
    tokenHash: hashToken(rawToken),
    expiresAt: { $gt: new Date() },
  });
  return record;
}

export async function createPasswordResetToken(userId) {
  const raw = generateRawToken();
  await PasswordResetToken.create({
    user: userId,
    tokenHash: hashToken(raw),
    expiresAt: new Date(Date.now() + 1 * HOUR),
  });
  return raw;
}

export async function consumePasswordResetToken(rawToken) {
  const record = await PasswordResetToken.findOne({
    tokenHash: hashToken(rawToken),
    expiresAt: { $gt: new Date() },
    usedAt: null,
  });
  if (!record) return null;
  record.usedAt = new Date();
  await record.save();
  return record;
}

export async function createSession(userId, { userAgent, ip } = {}) {
  const raw = generateRawToken();
  await Session.create({
    user: userId,
    refreshTokenHash: hashToken(raw),
    userAgent: userAgent || "",
    ip: ip || "",
    expiresAt: refreshTokenExpiryDate(),
  });
  return raw;
}

export async function rotateSession(rawRefreshToken, { userAgent, ip } = {}) {
  const session = await Session.findOne({
    refreshTokenHash: hashToken(rawRefreshToken),
    revokedAt: null,
    expiresAt: { $gt: new Date() },
  });
  if (!session) return null;

  session.revokedAt = new Date();
  await session.save();

  const raw = generateRawToken();
  const next = await Session.create({
    user: session.user,
    refreshTokenHash: hashToken(raw),
    userAgent: userAgent || session.userAgent,
    ip: ip || session.ip,
    expiresAt: refreshTokenExpiryDate(),
  });

  return { rawRefreshToken: raw, session: next, userId: session.user };
}

export async function revokeSession(rawRefreshToken) {
  await Session.updateOne(
    { refreshTokenHash: hashToken(rawRefreshToken), revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

export async function revokeAllSessions(userId) {
  await Session.updateMany({ user: userId, revokedAt: null }, { $set: { revokedAt: new Date() } });
}
