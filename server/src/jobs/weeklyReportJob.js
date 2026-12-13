import cron from "node-cron";
import User from "../models/User.js";
import WeeklyReport from "../models/WeeklyReport.js";
import Notification from "../models/Notification.js";
import { groqChat } from "../services/groqService.js";
import { getWeekBounds, getWeeklyMetrics } from "../services/studentInsights.js";

async function generateForStudents() {
  const { start, end } = getWeekBounds(new Date(), true);
  const students = await User.find({ role: "student", isActive: true }).select("_id name").lean();
  let generated = 0;
  for (const student of students) {
    try {
      const metrics = await getWeeklyMetrics(student._id, start, end);
      let narrative = `You completed ${metrics.tasksCompleted} tasks (${metrics.completionRate}% of tracked tasks), logged ${Math.round(metrics.focusMinutes / 60 * 10) / 10} focus hours, and recorded ${metrics.moodEntries} mood check-ins. ${metrics.overdueTasks} tasks due during the week remained incomplete.`;
      if (process.env.GROQ_API_KEY) {
        try {
          narrative = await groqChat([
            { role: "system", content: "Write a kind, concise, data-backed weekly study reflection in 3-5 sentences. Use only these metrics, mention one concrete success and one manageable next step. Do not diagnose or invent information." },
            { role: "user", content: JSON.stringify({ studentName: student.name, ...metrics }) },
          ], { maxTokens: 350, temperature: 0.35 });
        } catch (error) {
          console.warn(`[Cron] AI weekly narrative unavailable for a student: ${error.message}`);
        }
      }
      await WeeklyReport.findOneAndUpdate(
        { user: student._id, weekStart: start },
        { $set: { weekEnd: end, metrics, narrative }, $setOnInsert: { user: student._id, weekStart: start } },
        { upsert: true, runValidators: true }
      );
      await Notification.updateOne(
        { user: student._id, type: "system", "relatedEntity.kind": null, title: "Your weekly study report is ready", "relatedEntity.id": null, createdAt: { $gte: start, $lt: end } },
        { $setOnInsert: { user: student._id, type: "system", title: "Your weekly study report is ready", message: "Open Weekly Reports to review last week's progress.", relatedEntity: { kind: null, id: null }, isRead: false } },
        { upsert: true }
      );
      generated += 1;
    } catch (error) {
      console.error(`[Cron] Could not generate a weekly report for ${student._id}:`, error.message);
    }
  }
  console.log(`[Cron] Weekly report generation finished for ${generated}/${students.length} students`);
}

export async function runWeeklyReports() {
  return generateForStudents();
}

export function scheduleWeeklyReports() {
  const expression = process.env.WEEKLY_REPORT_CRON || "0 8 * * 1";
  cron.schedule(expression, () => runWeeklyReports().catch((error) => console.error("[Cron] Weekly reports failed:", error.message)));
  console.log(`[Cron] Weekly reports scheduled (${expression})`);
}
