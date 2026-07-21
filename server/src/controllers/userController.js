import asyncHandler from "express-async-handler";
import { Readable } from "node:stream";
import { ApiError } from "../utils/ApiError.js";
import cloudinary from "../config/cloudinary.js";
import { getIntegrationStatus } from "../config/integrations.js";
import { cascadeDeleteUser } from "../services/accountService.js";

const REFRESH_COOKIE_NAME = process.env.REFRESH_COOKIE_NAME || "nn_refresh_token";
const REFRESH_COOKIE_PATH = "/api/auth";

export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user.toPublicJSON() } });
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowed = ["name", "university", "bio", "timezone"];
  for (const field of allowed) {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  }
  await req.user.save();
  res.json({ success: true, data: { user: req.user.toPublicJSON() } });
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!getIntegrationStatus().cloudinary.configured) {
    throw ApiError.serviceUnavailable("Avatar uploads are not configured on this server yet");
  }
  if (!req.file) throw ApiError.badRequest("No image file provided");

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: "neuronest/avatars", transformation: [{ width: 512, height: 512, crop: "fill", gravity: "face" }] },
      (err, result) => (err ? reject(err) : resolve(result))
    );
    Readable.from(req.file.buffer).pipe(stream);
  });

  const previousPublicId = req.user.avatarPublicId;
  req.user.avatarUrl = uploadResult.secure_url;
  req.user.avatarPublicId = uploadResult.public_id;
  await req.user.save();

  if (previousPublicId) {
    cloudinary.uploader.destroy(previousPublicId).catch(() => {});
  }

  res.json({ success: true, data: { user: req.user.toPublicJSON() } });
});

export const deleteMe = asyncHandler(async (req, res) => {
  await cascadeDeleteUser(req.user._id);

  res.clearCookie(REFRESH_COOKIE_NAME, { path: REFRESH_COOKIE_PATH });
  res.json({ success: true, message: "Account deleted" });
});
