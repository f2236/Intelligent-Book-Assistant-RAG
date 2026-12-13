import asyncHandler from "express-async-handler";
import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import Notification from "../models/Notification.js";
import { ApiError } from "../utils/ApiError.js";

function buildFilter(user, query) {
  const filter = { user };
  if (query.status) filter.status = query.status;
  if (query.priority) filter.priority = query.priority;
  if (query.subject) filter.subject = query.subject;
  if (query.search) filter.$text = { $search: query.search };
  if (query.from || query.to) {
    filter.dueDate = {};
    if (query.from) filter.dueDate.$gte = new Date(query.from);
    if (query.to) filter.dueDate.$lte = new Date(query.to);
  }
  return filter;
}

export const listTasks = asyncHandler(async (req, res) => {
  const filter = buildFilter(req.user._id, req.query);
  const tasks = await Task.find(filter).sort({ dueDate: 1, createdAt: -1 });
  res.json({ success: true, data: { tasks } });
});

export const getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw ApiError.notFound("Task not found");
  res.json({ success: true, data: { task } });
});

export const createTask = asyncHandler(async (req, res) => {
  const { title, description, subject, priority, dueDate, status } = req.body;
  const task = await Task.create({
    user: req.user._id,
    title,
    description,
    subject,
    priority,
    dueDate: dueDate || null,
    status,
  });
  res.status(201).json({ success: true, data: { task } });
});

export const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw ApiError.notFound("Task not found");

  const allowed = ["title", "description", "subject", "priority", "dueDate", "status"];
  for (const field of allowed) {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  }
  if (task.status === "done" && !task.completedAt) task.completedAt = new Date();
  if (task.status !== "done") task.completedAt = null;
  if (task.isModified("dueDate")) task.dueReminderSentAt = null;

  await task.save();
  res.json({ success: true, data: { task } });
});

export const completeTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw ApiError.notFound("Task not found");

  task.status = task.status === "done" ? "todo" : "done";
  task.completedAt = task.status === "done" ? new Date() : null;
  await task.save();

  if (task.status === "done") {
    await Notification.create({
      user: req.user._id,
      type: "task-completed",
      title: "Task completed",
      message: `You completed "${task.title}"`,
      relatedEntity: { kind: "task", id: task._id },
    });
  }

  res.json({ success: true, data: { task } });
});

/**
 * Promotes a task into a tracked Goal — useful for turning a big assignment
 * (especially one synced from Classroom) into something with milestones and
 * progress, rather than just a single checkbox. One goal per task; calling
 * this again on an already-linked task just returns the existing goal.
 */
export const createGoalFromTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id });
  if (!task) throw ApiError.notFound("Task not found");

  if (task.linkedGoalId) {
    const existingGoal = await Goal.findOne({ _id: task.linkedGoalId, user: req.user._id });
    if (existingGoal) return res.json({ success: true, data: { goal: existingGoal }, message: "Already added to Goals" });
  }

  const descriptionParts = [];
  if (task.description) descriptionParts.push(task.description);
  if (task.source === "classroom") {
    descriptionParts.push(`Imported from Google Classroom${task.classroomCourseName ? ` (${task.classroomCourseName})` : ""}.`);
    if (task.classroomLink) descriptionParts.push(task.classroomLink);
  }

  const goal = await Goal.create({
    user: req.user._id,
    title: task.title,
    description: descriptionParts.join(" "),
    category: task.subject || "Academic",
    targetDate: task.dueDate,
    progress: task.status === "done" ? 100 : 0,
    status: task.status === "done" ? "completed" : "active",
  });

  task.linkedGoalId = goal._id;
  await task.save();

  res.status(201).json({ success: true, data: { goal } });
});

export const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!task) throw ApiError.notFound("Task not found");
  res.json({ success: true, message: "Task deleted" });
});
