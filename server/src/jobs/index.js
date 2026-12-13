import { scheduleClassroomSync } from "./classroomSyncJob.js";
import { scheduleTokenCleanup } from "./tokenCleanupJob.js";
import { scheduleTaskDueNotifications } from "./taskDueNotificationsJob.js";
import { scheduleWeeklyReports } from "./weeklyReportJob.js";
import { runClassroomSync } from "./classroomSyncJob.js";
import { runTokenCleanup } from "./tokenCleanupJob.js";
import { runTaskDueNotifications } from "./taskDueNotificationsJob.js";
import { runWeeklyReports } from "./weeklyReportJob.js";

export function startJobs() {
  scheduleClassroomSync();
  scheduleTokenCleanup();
  scheduleTaskDueNotifications();
  scheduleWeeklyReports();
}

// Serverless deployments cannot keep node-cron timers alive between requests.
// Vercel Cron calls these explicit, authenticated handlers instead.
export async function runVercelDailyJobs() {
  const names = ["classroomSync", "tokenCleanup", "dueNotifications"];
  const results = await Promise.allSettled([runClassroomSync(), runTokenCleanup(), runTaskDueNotifications()]);
  return Object.fromEntries(results.map((result, index) => [names[index], result.status === "fulfilled" ? result.value : { error: result.reason?.message || "Job failed" }]));
}

export async function runVercelWeeklyJobs() {
  return runWeeklyReports();
}
