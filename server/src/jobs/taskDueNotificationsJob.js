import cron from "node-cron";
import Task from "../models/Task.js";
import Notification from "../models/Notification.js";

const DUE_WINDOW_MS = 24 * 60 * 60 * 1000; // notify once a task is within 24h of its deadline (or already overdue)

async function checkDueTasks() {
  const now = new Date();
  const horizon = new Date(now.getTime() + DUE_WINDOW_MS);

  const dueSoon = await Task.find({
    status: { $ne: "done" },
    dueDate: { $ne: null, $lte: horizon },
    dueReminderSentAt: null,
  });

  for (const task of dueSoon) {
    const overdue = task.dueDate < now;
    await Notification.create({
      user: task.user,
      type: "task-due",
      title: overdue ? "Task overdue" : "Task due soon",
      message: overdue ? `"${task.title}" is overdue` : `"${task.title}" is due within 24 hours`,
      relatedEntity: { kind: "task", id: task._id },
    });
    task.dueReminderSentAt = now;
    await task.save();
  }

  if (dueSoon.length) {
    console.log(`[Cron] Due-task notifications: sent ${dueSoon.length}`);
  }
}

export async function runTaskDueNotifications() {
  return checkDueTasks();
}

export function scheduleTaskDueNotifications() {
  const expression = process.env.TASK_DUE_CRON || "*/30 * * * *";
  cron.schedule(expression, () => {
    runTaskDueNotifications().catch((err) => console.error("[Cron] Due-task notification check failed:", err.message));
  });
  console.log(`[Cron] Due-task notifications scheduled (${expression})`);
}
