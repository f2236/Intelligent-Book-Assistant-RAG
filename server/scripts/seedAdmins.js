/**
 * One-off / idempotent seed for the NeuroNest admin portal accounts.
 * Run with: node scripts/seedAdmins.js   (from the server/ directory)
 */
import "dotenv/config";
import dns from "node:dns";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";

if (process.env.DNS_SERVERS) {
  dns.setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));
}

const ADMIN_ACCOUNTS = [
  { name: "Sania Qamar", email: "sania.qamar@umt.edu.pk" },
  { name: "Faisal Nadeem", email: "faisal.nadeem@emt.edu.pk" },
];

const password = process.env.ADMIN_SEED_PASSWORD;

async function main() {
  if (!password) {
    console.error(
      "\nADMIN_SEED_PASSWORD is not set in server/.env.\n" +
        "Set it to the password these admin accounts should use, then re-run this script.\n"
    );
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGODB_URI);
  const passwordHash = await bcrypt.hash(password, 12);

  for (const account of ADMIN_ACCOUNTS) {
    const email = account.email.toLowerCase();
    const result = await User.findOneAndUpdate(
      { email },
      {
        $set: {
          name: account.name,
          email,
          passwordHash,
          authProvider: "local",
          role: "admin",
          isActive: true,
          isEmailVerified: true,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log(`Seeded admin: ${result.email} (${result._id})`);
  }

  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Admin seed failed:", err);
  process.exit(1);
});
