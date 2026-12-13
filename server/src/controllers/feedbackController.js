import asyncHandler from "express-async-handler";
import Feedback from "../models/Feedback.js";
import { ApiError } from "../utils/ApiError.js";

export const submitFeedback = asyncHandler(async (req, res) => {
  const message = typeof req.body.message === "string" ? req.body.message.trim() : "";
  if (message.length < 5 || message.length > 3000) throw ApiError.badRequest("Feedback must be between 5 and 3000 characters.");
  const category = ["idea", "bug", "praise"].includes(req.body.category) ? req.body.category : "idea";
  const rating = req.body.rating === null || req.body.rating === undefined ? null : Number(req.body.rating);
  if (rating !== null && (!Number.isInteger(rating) || rating < 1 || rating > 5)) throw ApiError.badRequest("Rating must be from 1 to 5.");
  const feedback = await Feedback.create({ user: req.user._id, category, rating, message });
  res.status(201).json({ success: true, data: { feedback } });
});
