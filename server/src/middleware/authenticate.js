import asyncHandler from "express-async-handler";
import { ApiError } from "../utils/ApiError.js";
import { verifyAccessToken } from "../utils/tokens.js";
import User from "../models/User.js";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization || "";
  // Query-param fallback is used only by the Google Classroom "connect" redirect,
  // which is a top-level browser navigation and can't carry an Authorization header.
  const token = header.startsWith("Bearer ") ? header.slice(7) : req.query.token || null;

  if (!token) throw ApiError.unauthorized("Missing access token");

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch {
    throw ApiError.unauthorized("Access token is invalid or expired");
  }

  const user = await User.findById(payload.sub);
  if (!user) throw ApiError.unauthorized("User no longer exists");
  if (!user.isActive) throw ApiError.forbidden("Your account has been deactivated. Contact an administrator.");

  req.user = user;
  next();
});
