import cron from "node-cron";
import ClassroomConnection from "../models/ClassroomConnection.js";
import { syncClassroomForUser } from "../services/classroomService.js";
import { getIntegrationStatus } from "../config/integrations.js";

export function scheduleClassroomSync() {
  if (!getIntegrationStatus().classroom.configured) {
    console.log("[Cron] Classroom auto-sync skipped — Google Classroom is not configured");
    return;
  }

  const expression = process.env.CLASSROOM_SYNC_CRON || "*/30 * * * *";
  cron.schedule(expression, async () => {
    const connections = await ClassroomConnection.find({ status: "connected" }).select("user");
    for (const connection of connections) {
      try {
        await syncClassroomForUser(connection.user);
      } catch (err) {
        console.error(`[Cron] Classroom sync failed for user ${connection.user}:`, err.message);
      }
    }
  });

  console.log(`[Cron] Classroom auto-sync scheduled (${expression})`);
}
