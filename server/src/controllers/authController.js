import asyncHandler from "express-async-handler";
import bcrypt from "bcryptjs";
import User from "../models/User.js";
import { ApiError } from "../utils/ApiError.js";
import { signAccessToken } from "../utils/tokens.js";
import {
  createEmailVerificationToken,
  consumeEmailVerificationToken,
  createPasswordResetToken,
  consumePasswordResetToken,
  createSession,
  rotateSession,
  revokeSession,
  revokeAllSessions,
} from "../services/tokenService.js";
import { sendEmail, verificationEmailTemplate, passwordResetEmailTemplate } from "../services/emailService.js";
import { getIntegrationStatus } from "../config/integrations.js";
import passport from "../config/passport.js";

const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME || "nn_refresh_token";
const REFRESH_COOKIE_PATH = "/api/auth";

function setRefreshCookie(res, token) {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: REFRESH_COOKIE_PATH,
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
}

async function issueSessionAndRespond(req, res, user, statusCode = 200) {
  const refreshToken = await createSession(user._id, {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  });
  setRefreshCookie(res, refreshToken);
  const accessToken = signAccessToken(user);

  res.status(statusCode).json({
    success: true,
    data: { user: user.toPublicJSON(), accessToken },
  });
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw ApiError.conflict("An account with this email already exists");

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email: email.toLowerCase(), passwordHash, authProvider: "local" });

  const rawToken = await createEmailVerificationToken(user._id);
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
  await sendEmail({ to: user.email, ...verificationEmailTemplate({ name: user.name, verifyUrl }) });

  await issueSessionAndRespond(req, res, user, 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user || user.authProvider !== "local") throw ApiError.unauthorized("Invalid email or password");

  const valid = await user.comparePassword(password);
  if (!valid) throw ApiError.unauthorized("Invalid email or password");

  if (!user.isActive) throw ApiError.forbidden("Your account has been deactivated. Contact an administrator.");

  user.lastLoginAt = new Date();
  await user.save();

  await issueSessionAndRespond(req, res, user);
});

/**
 * Dedicated admin-portal login. Deliberately separate from the student
 * `login` above so the admin console never accepts a student credential pair
 * (defense in depth beyond the client-side route guard).
 */
export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+passwordHash");
  if (!user || user.authProvider !== "local" || user.role !== "admin") {
    throw ApiError.unauthorized("Invalid email or password");
  }

  const valid = await user.comparePassword(password);
  if (!valid) throw ApiError.unauthorized("Invalid email or password");

  if (!user.isActive) throw ApiError.forbidden("This admin account has been deactivated.");

  user.lastLoginAt = new Date();
  await user.save();

  await issueSessionAndRespond(req, res, user);
});

export const refresh = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (!rawRefreshToken) throw ApiError.unauthorized("Missing refresh token");

  const rotated = await rotateSession(rawRefreshToken, {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  });
  if (!rotated) {
    clearRefreshCookie(res);
    throw ApiError.unauthorized("Session expired, please log in again");
  }

  const user = await User.findById(rotated.userId);
  if (!user || !user.isActive) {
    await revokeSession(rotated.rawRefreshToken);
    clearRefreshCookie(res);
    throw ApiError.unauthorized("Session expired, please log in again");
  }

  setRefreshCookie(res, rotated.rawRefreshToken);
  const accessToken = signAccessToken(user);

  res.json({ success: true, data: { user: user.toPublicJSON(), accessToken } });
});

export const logout = asyncHandler(async (req, res) => {
  const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
  if (rawRefreshToken) await revokeSession(rawRefreshToken);
  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out" });
});

export const verifyEmail = asyncHandler(async (req, res) => {
  const record = await consumeEmailVerificationToken(req.params.token);
  if (!record) throw ApiError.badRequest("Verification link is invalid or has expired");

  await User.findByIdAndUpdate(record.user, { isEmailVerified: true });
  res.json({ success: true, message: "Email verified successfully" });
});

export const resendVerification = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase() });
  // Always respond success to avoid leaking which emails are registered.
  if (!user || user.isEmailVerified) {
    return res.json({ success: true, message: "If that account exists, a verification email has been sent" });
  }

  const rawToken = await createEmailVerificationToken(user._id);
  const verifyUrl = `${process.env.CLIENT_URL}/verify-email/${rawToken}`;
  await sendEmail({ to: user.email, ...verificationEmailTemplate({ name: user.name, verifyUrl }) });

  res.json({ success: true, message: "If that account exists, a verification email has been sent" });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email?.toLowerCase(), authProvider: "local" });

  if (user) {
    const rawToken = await createPasswordResetToken(user._id);
    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    await sendEmail({ to: user.email, ...passwordResetEmailTemplate({ name: user.name, resetUrl }) });
  }

  res.json({ success: true, message: "If that account exists, a password reset email has been sent" });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const record = await consumePasswordResetToken(req.params.token);
  if (!record) throw ApiError.badRequest("Reset link is invalid or has expired");

  const passwordHash = await bcrypt.hash(req.body.password, 12);
  await User.findByIdAndUpdate(record.user, { passwordHash });

  res.json({ success: true, message: "Password reset successfully. You can now log in." });
});

/**
 * Resets a password directly against an email address, with no emailed
 * token step. Used because this deployment has no SMTP provider configured;
 * see server/.env.example to switch back to the token-based flow above once
 * one is. Existing sessions are revoked so a stale login can't outlive the
 * password change.
 */
export const resetPasswordDirect = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase(), authProvider: "local" });
  if (!user) {
    throw ApiError.notFound("No account with that email uses a password (it may sign in with Google instead)");
  }

  user.passwordHash = await bcrypt.hash(password, 12);
  await user.save();
  await revokeAllSessions(user._id);

  res.json({ success: true, message: "Password reset successfully. You can now log in." });
});

export const googleAuth = asyncHandler(async (req, res, next) => {
  if (!getIntegrationStatus().google.configured) {
    throw ApiError.serviceUnavailable("Google Sign-In is not configured on this server yet");
  }
  passport.authenticate("google", { scope: ["profile", "email"], session: false })(req, res, next);
});

export const googleCallback = [
  (req, res, next) => {
    if (!getIntegrationStatus().google.configured) {
      throw ApiError.serviceUnavailable("Google Sign-In is not configured on this server yet");
    }
    passport.authenticate("google", { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=google` })(
      req,
      res,
      next
    );
  },
  asyncHandler(async (req, res) => {
    const user = req.user;
    if (!user.isActive) {
      return res.redirect(`${process.env.CLIENT_URL}/login?error=deactivated`);
    }
    user.lastLoginAt = new Date();
    await user.save();

    const refreshToken = await createSession(user._id, {
      userAgent: req.headers["user-agent"],
      ip: req.ip,
    });
    setRefreshCookie(res, refreshToken);
    const accessToken = signAccessToken(user);

    res.redirect(`${process.env.CLIENT_URL}/auth/google/callback?accessToken=${accessToken}`);
  }),
];

export const changePassword = asyncHandler(async (req, res) => {
  if (req.user.authProvider !== "local") {
    throw ApiError.badRequest("This account signs in with Google and has no password to change");
  }

  const user = await User.findById(req.user._id).select("+passwordHash");
  const valid = await user.comparePassword(req.body.currentPassword);
  if (!valid) throw ApiError.unauthorized("Current password is incorrect");

  user.passwordHash = await bcrypt.hash(req.body.newPassword, 12);
  await user.save();
  await revokeAllSessions(user._id);

  const refreshToken = await createSession(user._id, {
    userAgent: req.headers["user-agent"],
    ip: req.ip,
  });
  setRefreshCookie(res, refreshToken);
  const accessToken = signAccessToken(user);

  res.json({ success: true, message: "Password changed", data: { accessToken } });
});

export const logoutAllDevices = asyncHandler(async (req, res) => {
  await revokeAllSessions(req.user._id);
  clearRefreshCookie(res);
  res.json({ success: true, message: "Logged out of all devices" });
});
