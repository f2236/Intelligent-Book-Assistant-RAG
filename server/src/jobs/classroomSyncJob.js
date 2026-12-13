import cron from "node-cron";
import ClassroomConnection from "../models/ClassroomConnection.js";
import { syncClassroomForUser } from "../services/classroomService.js";
import { getIntegrationStatus } from "../config/integrations.js";

export async function runClassroomSync() {
  if (!getIntegrationStatus().classroom.configured) {
    return { skipped: true, synced: 0 };
  }

  const connections = await ClassroomConnection.find({ status: "connected" }).select("user");
  let synced = 0;
  for (const connection of connections) {
    try {
      const result = await syncClassroomForUser(connection.user);
      if (result?.synced) synced += 1;
    } catch (err) {
      console.error(`[Cron] Classroom sync failed for user ${connection.user}:`, err.message);
    }
  }
  return { skipped: false, synced };
}

export function scheduleClassroomSync() {
  if (!getIntegrationStatus().classroom.configured) {
    console.log("[Cron] Classroom auto-sync skipped — Google Classroom is not configured");
    return;
  }
  const expression = process.env.CLASSROOM_SYNC_CRON || "*/30 * * * *";
  cron.schedule(expression, () => runClassroomSync().catch((error) => console.error("[Cron] Classroom sync failed:", error.message)));
  console.log(`[Cron] Classroom auto-sync scheduled (${expression})`);
}
