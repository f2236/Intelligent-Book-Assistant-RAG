import asyncHandler from "express-async-handler";
import MoodEntry from "../models/MoodEntry.js";
import { ApiError } from "../utils/ApiError.js";
import { getStudentContext } from "../services/studentInsights.js";
import { analyzeMoodText, summarizeMoodSemantics } from "../services/moodSemantics.js";
import WellnessReset from "../models/WellnessReset.js";

const todayKey = () => new Date().toISOString().slice(0, 10);

export const checkIn = asyncHandler(async (req, res) => {
  const { mood, stressLevel, factors, note } = req.body;
  const hasMood = mood !== undefined && mood !== null;
  const hasStress = stressLevel !== undefined && stressLevel !== null;
  if (!hasMood && !hasStress) throw ApiError.badRequest("Choose a mood or stress level to save your check-in.");
  if (hasMood && (!Number.isInteger(mood) || mood < 1 || mood > 5)) throw ApiError.badRequest("Mood must be from 1 to 5.");
  if (hasStress && (!Number.isInteger(stressLevel) || stressLevel < 0 || stressLevel > 100)) throw ApiError.badRequest("Stress level must be from 0 to 100.");
  if (note !== undefined && (typeof note !== "string" || note.length > 1000)) throw ApiError.badRequest("Notes must be 1000 characters or fewer.");

  const updates = { loggedAt: new Date() };
  if (hasMood) updates.mood = mood;
  if (hasStress) updates.stressLevel = stressLevel;
  if (Array.isArray(factors)) updates.factors = [...new Set(factors.filter((item) => typeof item === "string").map((item) => item.trim().slice(0, 80)))].slice(0, 12);
  if (note !== undefined) updates.note = note.trim();
  const prior = await MoodEntry.findOne({ user: req.user._id, dayKey: todayKey() }).select("note factors").lean();
  const effectiveNote = note !== undefined ? note.trim() : prior?.note || "";
  const effectiveFactors = Array.isArray(factors) ? updates.factors : prior?.factors || [];
  if (hasMood || hasStress || note !== undefined || factors !== undefined) {
    updates.semanticAnalysis = analyzeMoodText(effectiveNote, effectiveFactors);
  }

  const entry = await MoodEntry.findOneAndUpdate(
    { user: req.user._id, dayKey: todayKey() },
    { $set: updates, $setOnInsert: { user: req.user._id, dayKey: todayKey() } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );
  const context = await getStudentContext(req.user._id);
  res.json({ success: true, data: { entry, stressScore: context.stressScore, stressLevel: context.stressLevel } });
});

export const history = asyncHandler(async (req, res) => {
  const days = Math.max(1, Math.min(365, Number(req.query.days) || 30));
  const since = new Date(Date.now() - days * 86400000);
  const entries = await MoodEntry.find({ user: req.user._id, loggedAt: { $gte: since } }).sort({ loggedAt: 1 }).lean();
  res.json({ success: true, data: { entries } });
});

export const insights = asyncHandler(async (req, res) => {
  const context = await getStudentContext(req.user._id);
  const latest = await MoodEntry.findOne({ user: req.user._id }).sort({ loggedAt: -1 }).lean();
  const semanticEntries = await MoodEntry.find({ user: req.user._id, loggedAt: { $gte: new Date(Date.now() - 30 * 86400000) } }).select("semanticAnalysis mood stressLevel loggedAt").sort({ loggedAt: 1 }).lean();
  const semanticThemes = summarizeMoodSemantics(semanticEntries);
  const sentimentCounts = semanticEntries.reduce((counts, entry) => { const label = entry.semanticAnalysis?.sentiment; if (label) counts[label] = (counts[label] || 0) + 1; return counts; }, {});
  res.json({ success: true, data: {
    stressScore: context.stressScore,
    stressLevel: context.stressLevel,
    averageMood: context.averageMood,
    averageReportedStress: context.averageReportedStress,
    overdueTasks: context.overdueTasks,
    recentFocusMinutes: context.focusMinutes,
    lowMoodStreak: context.lowMoodStreak,
    latestCheckIn: latest,
    semantic: { themes: semanticThemes, sentimentCounts, analyzedDays: semanticEntries.filter((entry) => entry.semanticAnalysis).length, latest: latest?.semanticAnalysis || null },
  } });
});

export const logReset = asyncHandler(async (req, res) => {
  const { strategy, beforeStress, afterStress, durationSeconds, semanticTheme } = req.body;
  if (!["breathing", "brain-dump", "task-shrink"].includes(strategy)) throw ApiError.badRequest("Choose a valid reset activity.");
  if (![beforeStress, afterStress].every((value) => Number.isInteger(value) && value >= 0 && value <= 100)) throw ApiError.badRequest("Stress scores must be from 0 to 100.");
  if (!Number.isInteger(durationSeconds) || durationSeconds < 1 || durationSeconds > 900) throw ApiError.badRequest("Reset duration must be between 1 and 900 seconds.");
  const reset = await WellnessReset.create({ user: req.user._id, strategy, beforeStress, afterStress, durationSeconds, semanticTheme: String(semanticTheme || "general").slice(0, 40) });
  await MoodEntry.findOneAndUpdate(
    { user: req.user._id, dayKey: todayKey() },
    { $set: { loggedAt: new Date(), stressLevel: afterStress }, $setOnInsert: { user: req.user._id, dayKey: todayKey(), factors: [], note: "" } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  res.status(201).json({ success: true, data: { reset } });
});

export const resetHistory = asyncHandler(async (req, res) => {
  const resets = await WellnessReset.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean();
  res.json({ success: true, data: { resets } });
});
