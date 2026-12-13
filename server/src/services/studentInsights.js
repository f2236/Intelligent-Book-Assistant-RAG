import Task from "../models/Task.js";
import Goal from "../models/Goal.js";
import MoodEntry from "../models/MoodEntry.js";
import FocusSession from "../models/FocusSession.js";
import StudyPlan from "../models/StudyPlan.js";

export async function getStudentContext(userId) {
  const now = new Date();
  const since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const [tasks, goals, moods, focusSessions, plan] = await Promise.all([
    Task.find({ user: userId }).sort({ dueDate: 1 }).limit(100).lean(),
    Goal.find({ user: userId, status: "active" }).sort({ targetDate: 1 }).limit(30).lean(),
    MoodEntry.find({ user: userId, loggedAt: { $gte: since } }).sort({ loggedAt: -1 }).limit(30).lean(),
    FocusSession.find({ user: userId, completedAt: { $gte: since } }).sort({ completedAt: -1 }).limit(60).lean(),
    StudyPlan.findOne({ user: userId }).sort({ createdAt: -1 }).lean(),
  ]);

  const openTasks = tasks.filter((task) => task.status !== "done");
  const overdueTasks = openTasks.filter((task) => task.dueDate && new Date(task.dueDate) < now);
  const scoredMoods = moods.filter((entry) => Number.isFinite(entry.mood));
  const averageMood = scoredMoods.length ? scoredMoods.reduce((sum, entry) => sum + entry.mood, 0) / scoredMoods.length : null;
  const reportedStress = moods.filter((entry) => Number.isFinite(entry.stressLevel));
  const averageReportedStress = reportedStress.length ? reportedStress.reduce((sum, entry) => sum + entry.stressLevel, 0) / reportedStress.length : null;
  const focusMinutes = focusSessions.reduce((sum, session) => sum + session.minutes, 0);
  const moodByDay = new Map(scoredMoods.map((entry) => [entry.dayKey || new Date(entry.loggedAt).toISOString().slice(0, 10), entry.mood]));
  let lowMoodStreak = 0;
  const today = new Date();
  for (let offset = 0; offset < 7; offset += 1) {
    const day = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() - offset)).toISOString().slice(0, 10);
    if (!moodByDay.has(day) || moodByDay.get(day) > 2) break;
    lowMoodStreak += 1;
  }
  const score = Math.round(Math.min(100,
    (averageMood === null ? 0 : ((5 - averageMood) / 4) * 25) +
    (averageReportedStress === null ? 0 : (averageReportedStress / 100) * 35) +
    Math.min(20, overdueTasks.length * 5) +
    Math.min(10, lowMoodStreak * 3) +
    (focusMinutes < 60 && openTasks.length > 0 ? 10 : 0)
  ));
  const stressLevel = score >= 65 ? "high" : score >= 35 ? "moderate" : "low";

  return {
    tasks: tasks.map((task) => ({
      id: task._id,
      title: task.title,
      subject: task.subject,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      source: task.source,
    })),
    openTasks: openTasks.length,
    overdueTasks: overdueTasks.length,
    goals: goals.map((goal) => ({ title: goal.title, category: goal.category, targetDate: goal.targetDate, progress: goal.progress })),
    moods: moods.map((entry) => ({ mood: entry.mood, stressLevel: entry.stressLevel, loggedAt: entry.loggedAt })),
    averageMood: averageMood === null ? null : Number(averageMood.toFixed(1)),
    averageReportedStress: averageReportedStress === null ? null : Math.round(averageReportedStress),
    focusSessions: focusSessions.map((session) => ({ subject: session.subject, minutes: session.minutes, completedAt: session.completedAt })),
    focusMinutes,
    overdueCount: overdueTasks.length,
    lowMoodStreak,
    stressScore: score,
    stressLevel,
    plan: plan ? { summary: plan.summary, blocks: plan.blocks.slice(0, 20) } : null,
  };
}

export function getWeekBounds(date = new Date(), previousWeek = false) {
  const start = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  const day = (start.getUTCDay() + 6) % 7;
  start.setUTCDate(start.getUTCDate() - day - (previousWeek ? 7 : 0));
  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 7);
  return { start, end };
}

export async function getWeeklyMetrics(userId, start, end) {
  const [tasks, moods, focusSessions] = await Promise.all([
    Task.find({ user: userId, $or: [
      { createdAt: { $gte: start, $lt: end } },
      { completedAt: { $gte: start, $lt: end } },
      { dueDate: { $gte: start, $lt: end } },
    ] }).lean(),
    MoodEntry.find({ user: userId, loggedAt: { $gte: start, $lt: end } }).lean(),
    FocusSession.find({ user: userId, completedAt: { $gte: start, $lt: end } }).lean(),
  ]);
  const completed = tasks.filter((task) => task.status === "done" && task.completedAt && task.completedAt >= start && task.completedAt < end).length;
  const overdue = tasks.filter((task) => task.status !== "done" && task.dueDate && task.dueDate < end && task.dueDate >= start).length;
  const moodsWithScores = moods.filter((entry) => Number.isFinite(entry.mood));
  const averageMood = moodsWithScores.length ? moodsWithScores.reduce((sum, entry) => sum + entry.mood, 0) / moodsWithScores.length : null;
  const focusMinutes = focusSessions.reduce((sum, session) => sum + session.minutes, 0);
  const subjectMinutes = {};
  for (const session of focusSessions) subjectMinutes[session.subject || "General"] = (subjectMinutes[session.subject || "General"] || 0) + session.minutes;
  return {
    tasksCreated: tasks.filter((task) => task.createdAt >= start && task.createdAt < end).length,
    tasksCompleted: completed,
    completionRate: tasks.length ? Math.round((completed / tasks.length) * 100) : 0,
    overdueTasks: overdue,
    focusMinutes,
    focusSessions: focusSessions.length,
    averageMood: averageMood === null ? null : Number(averageMood.toFixed(1)),
    moodEntries: moodsWithScores.length,
    subjectMinutes,
  };
}
