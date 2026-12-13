import dns from "node:dns";
import mongoose from "mongoose";

// Use these only on networks where the OS resolver cannot resolve Atlas SRV/TXT records.
if (process.env.DNS_SERVERS && process.env.DNS_OVER_HTTPS !== "true") {
  dns.setServers(process.env.DNS_SERVERS.split(",").map((server) => server.trim()));
}

const MAX_ATTEMPTS = 6;
const RETRY_DELAYS_MS = [2000, 4000, 8000, 15000, 30000];
let connectionPromise = null;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectWithRetry() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("<username>")) {
    throw new Error("MONGODB_URI is missing or still contains placeholder values.");
  }

  mongoose.set("strictQuery", true);
  // Serverless requests should fail promptly and be retried on a later request.
  const maxAttempts = process.env.VERCEL ? 1 : MAX_ATTEMPTS;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await mongoose.connect(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 10000 });
      console.log(`[MongoDB] Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
      return mongoose;
    } catch (error) {
      console.error(`[MongoDB] Connection attempt ${attempt}/${maxAttempts} failed: ${error.message}`);
      if (attempt === maxAttempts) throw error;
      await sleep(RETRY_DELAYS_MS[attempt - 1]);
    }
  }
}

export function connectDB() {
  if (mongoose.connection.readyState === 1) return Promise.resolve(mongoose);
  if (!connectionPromise) {
    connectionPromise = connectWithRetry().catch((error) => {
      connectionPromise = null;
      throw error;
    });
  }
  return connectionPromise;
}

mongoose.connection.on("disconnected", () => {
  connectionPromise = null;
  console.warn("[MongoDB] Disconnected");
});
