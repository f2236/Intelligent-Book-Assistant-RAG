import { scheduleClassroomSync } from "./classroomSyncJob.js";
import { scheduleTokenCleanup } from "./tokenCleanupJob.js";

export function startJobs() {
  scheduleClassroomSync();
  scheduleTokenCleanup();
}
