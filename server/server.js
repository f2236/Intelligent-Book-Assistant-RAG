import "dotenv/config";
import app from "./src/app.js";
import { connectDB } from "./src/config/db.js";
import { logIntegrationStatus } from "./src/config/integrations.js";
import { startJobs } from "./src/jobs/index.js";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  await connectDB();
  logIntegrationStatus();
  startJobs();

  app.listen(PORT, () => {
    console.log(`NeuroNest API listening on port ${PORT} [${process.env.NODE_ENV || "development"}]`);
  });
}

bootstrap().catch((err) => {
  console.error("Fatal error during server bootstrap:", err);
  process.exit(1);
});
