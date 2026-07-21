import { scheduleClassroomSync } from "./classroomSyncJob.js";
import { scheduleTokenCleanup } from "./tokenCleanupJob.js";
import { scheduleTaskDueNotifications } from "./taskDueNotificationsJob.js";

export function startJobs() {
  scheduleClassroomSync();
  scheduleTokenCleanup();
  scheduleTaskDueNotifications();
}
