import asyncHandler from "express-async-handler";
import Task from "../models/Task.js";
import MoodEntry from "../models/MoodEntry.js";
import FocusSession from "../models/FocusSession.js";
import WeeklyReport from "../models/WeeklyReport.js";
import { ApiError } from "../utils/ApiError.js";
import { groqChat } from "../services/groqService.js";
import { getWeekBounds, getWeeklyMetrics } from "../services/studentInsights.js";

export const focusSummary = asyncHandler(async (req, res) => {
  const now = new Date();
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const [today, recent] = await Promise.all([
    FocusSession.find({ user: req.user._id, completedAt: { $gte: dayStart } }).sort({ completedAt: -1 }).lean(),
    FocusSession.find({ user: req.user._id }).sort({ completedAt: -1 }).limit(30).lean(),
  ]);
  res.json({ success: true, data: {
    todayMinutes: today.reduce((sum, session) => sum + session.minutes, 0),
    todaySessions: today.length,
    recentSessions: recent,
  } });
});

export const logFocusSession = asyncHandler(async (req, res) => {
  const minutes = Number(req.body.minutes);
  const cycles = Number(req.body.cycles ?? 1);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 240) throw ApiError.badRequest("Focus duration must be between 1 and 240 minutes.");
  if (!Number.isInteger(cycles) || cycles < 1 || cycles > 12) throw ApiError.badRequest("Cycle count must be between 1 and 12.");
  let task = null;
  if (req.body.taskId) {
    task = await Task.findOne({ _id: req.body.taskId, user: req.user._id });
    if (!task) throw ApiError.badRequest("The selected task is not available.");
  }
  const completedAt = req.body.completedAt ? new Date(req.body.completedAt) : new Date();
  if (Number.isNaN(completedAt.getTime()) || completedAt.getTime() > Date.now() + 60000) throw ApiError.badRequest("Choose a valid focus session completion time.");
  const session = await FocusSession.create({
    user: req.user._id,
    task: task?._id || null,
    taskTitle: task?.title || String(req.body.taskTitle || "Independent study").trim().slice(0, 200),
    subject: task?.subject || String(req.body.subject || "General").trim().slice(0, 80),
    minutes,
    cycles,
    completedAt,
  });
  res.status(201).json({ success: true, data: { session } });
});

export const analytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 86400000);
  const [currentWeek, fourWeeks, tasks, moods, sessions] = await Promise.all([
    getWeeklyMetrics(req.user._id, getWeekBounds(now).start, getWeekBounds(now).end),
    Promise.all(Array.from({ length: 4 }, (_, index) => {
      const bounds = getWeekBounds(new Date(now.getTime() - index * 7 * 86400000));
      return getWeeklyMetrics(req.user._id, bounds.start, bounds.end).then((metrics) => ({ weekStart: bounds.start, ...metrics }));
    })),
    Task.find({ user: req.user._id, $or: [{ completedAt: { $gte: thirtyDaysAgo } }, { createdAt: { $gte: thirtyDaysAgo } }] }).select("status createdAt completedAt").lean(),
    MoodEntry.find({ user: req.user._id, loggedAt: { $gte: thirtyDaysAgo } }).select("mood stressLevel loggedAt").sort({ loggedAt: 1 }).lean(),
    FocusSession.find({ user: req.user._id, completedAt: { $gte: thirtyDaysAgo } }).select("subject minutes completedAt").lean(),
  ]);
  const moodValues = moods.filter((entry) => Number.isFinite(entry.mood)).map((entry) => entry.mood);
  const averageMood = moodValues.length ? Number((moodValues.reduce((sum, value) => sum + value, 0) / moodValues.length).toFixed(1)) : null;
  const completed = tasks.filter((task) => task.status === "done" && task.completedAt);
  const completedPerWeek = fourWeeks.map((week) => ({
    weekStart: week.weekStart,
    completed: completed.filter((task) => task.completedAt >= week.weekStart && task.completedAt < new Date(week.weekStart.getTime() + 7 * 86400000)).length,
  })).reverse();
  const subjectMinutes = {};
  for (const session of sessions) subjectMinutes[session.subject || "General"] = (subjectMinutes[session.subject || "General"] || 0) + session.minutes;
  const firstHalf = moods.filter((entry) => new Date(entry.loggedAt) < new Date(now.getTime() - 15 * 86400000));
  const secondHalf = moods.filter((entry) => new Date(entry.loggedAt) >= new Date(now.getTime() - 15 * 86400000));
  const avg = (list) => list.length ? list.reduce((sum, entry) => sum + (entry.mood || 0), 0) / list.length : null;
  const moodDiff = avg(firstHalf) === null || avg(secondHalf) === null ? null : Number((avg(secondHalf) - avg(firstHalf)).toFixed(1));
  res.json({ success: true, data: {
    currentWeek,
    averageMood,
    focusMinutes30Days: sessions.reduce((sum, session) => sum + session.minutes, 0),
    moodTrend: moods,
    completionTrend: completedPerWeek,
    subjectMinutes,
    moodProductivityObservation: moodDiff === null ? null : moodDiff < -0.5 && currentWeek.completionRate < 50
      ? "Your recent mood and task completion have both been lower. Consider easing your workload and talking with someone you trust."
      : moodDiff > 0.5 && currentWeek.completionRate > 60
        ? "Your recent mood and task completion have both improved. Keep the routines that are helping."
        : "There is not a clear same-direction mood and task-completion change in this period.",
  } });
});

function getPreviousFullWeek(date = new Date()) {
  const current = getWeekBounds(date).start;
  const start = new Date(current);
  start.setUTCDate(start.getUTCDate() - 7);
  const end = new Date(current);
  return { start, end };
}

export const listReports = asyncHandler(async (req, res) => {
  const reports = await WeeklyReport.find({ user: req.user._id }).sort({ weekStart: -1 }).limit(16).lean();
  res.json({ success: true, data: { reports } });
});

export const generateReport = asyncHandler(async (req, res) => {
  const parsed = req.body.weekStart ? new Date(req.body.weekStart) : null;
  if (req.body.weekStart && Number.isNaN(parsed.getTime())) throw ApiError.badRequest("Choose a valid report week.");
  let bounds = parsed ? getWeekBounds(parsed) : getPreviousFullWeek();
  const metrics = await getWeeklyMetrics(req.user._id, bounds.start, bounds.end);
  let narrative = `You completed ${metrics.tasksCompleted} tasks (${metrics.completionRate}% of tracked tasks), logged ${Math.round(metrics.focusMinutes / 60 * 10) / 10} focus hours, and recorded ${metrics.moodEntries} mood check-ins. ${metrics.overdueTasks} tasks due during the week remained incomplete.`;
  if (process.env.GROQ_API_KEY) {
    try {
      narrative = await groqChat([
        { role: "system", content: "Write an encouraging weekly student progress reflection in 3-5 sentences. Use only the supplied metrics, avoid diagnosis, call out one concrete success and one gentle next step, and never invent data." },
        { role: "user", content: JSON.stringify(metrics) },
      ], { maxTokens: 400, temperature: 0.35 });
    } catch {
      // Keep the data-backed report available when the optional AI narrative is unavailable.
    }
  }
  const report = await WeeklyReport.findOneAndUpdate(
    { user: req.user._id, weekStart: bounds.start },
    { $set: { weekEnd: bounds.end, metrics, narrative }, $setOnInsert: { user: req.user._id, weekStart: bounds.start } },
    { new: true, upsert: true, runValidators: true }
  );
  res.json({ success: true, data: { report } });
});
