import dns from "node:dns";
import mongoose from "mongoose";

// mongodb+srv:// URIs (Atlas) resolve their real hosts via DNS SRV/TXT records.
// Some networks/sandboxes block those record types on the default resolver
// while regular A/AAAA lookups work fine. Pointing Node at a public resolver
// avoids spurious "querySrv ECONNREFUSED" failures without changing the URI.
if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes("<username>")) {
    console.error(
      "\n[MongoDB] MONGODB_URI is not set (or still has placeholder values) in server/.env.\n" +
        "Create a MongoDB Atlas cluster, then copy the connection string into MONGODB_URI.\n" +
        "See server/.env.example for the exact format.\n"
    );
    process.exit(1);
  }

  mongoose.set("strictQuery", true);

  try {
    await mongoose.connect(uri);
    console.log(`[MongoDB] Connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  } catch (err) {
    console.error("[MongoDB] Connection failed:", err.message);
    process.exit(1);
  }

  mongoose.connection.on("disconnected", () => {
    console.warn("[MongoDB] Disconnected");
  });
}
