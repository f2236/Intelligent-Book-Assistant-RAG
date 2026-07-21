import asyncHandler from "express-async-handler";
import Goal from "../models/Goal.js";
import Notification from "../models/Notification.js";
import { ApiError } from "../utils/ApiError.js";

export const listGoals = asyncHandler(async (req, res) => {
  const filter = { user: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  const goals = await Goal.find(filter).sort({ createdAt: -1 });
  res.json({ success: true, data: { goals } });
});

export const getGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw ApiError.notFound("Goal not found");
  res.json({ success: true, data: { goal } });
});

export const createGoal = asyncHandler(async (req, res) => {
  const { title, description, category, targetDate, milestones } = req.body;
  const goal = await Goal.create({
    user: req.user._id,
    title,
    description,
    category,
    targetDate: targetDate || null,
    milestones: milestones || [],
  });
  res.status(201).json({ success: true, data: { goal } });
});

export const updateGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOne({ _id: req.params.id, user: req.user._id });
  if (!goal) throw ApiError.notFound("Goal not found");

  const allowed = ["title", "description", "category", "targetDate", "progress", "status", "milestones"];
  for (const field of allowed) {
    if (req.body[field] !== undefined) goal[field] = req.body[field];
  }

  const wasCompleted = goal.status === "completed";
  if (goal.progress >= 100) goal.status = "completed";

  await goal.save();

  if (!wasCompleted && goal.status === "completed") {
    await Notification.create({
      user: req.user._id,
      type: "goal-progress",
      title: "Goal achieved",
      message: `You reached your goal "${goal.title}"`,
      relatedEntity: { kind: "goal", id: goal._id },
    });
  }

  res.json({ success: true, data: { goal } });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  const goal = await Goal.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!goal) throw ApiError.notFound("Goal not found");
  res.json({ success: true, message: "Goal deleted" });
});
