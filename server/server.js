import "dotenv/config";

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  if (process.env.DNS_OVER_HTTPS === "true") {
    await import("./src/config/dnsOverHttps.js");
  }

  const [{ default: app }, { connectDB }, { logIntegrationStatus }, { startJobs }] = await Promise.all([
    import("./src/app.js"),
    import("./src/config/db.js"),
    import("./src/config/integrations.js"),
    import("./src/jobs/index.js"),
  ]);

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
