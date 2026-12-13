/**
 * Central source of truth for which optional third-party integrations have
 * real credentials configured. Controllers/services check these flags and
 * return a clean "not configured yet" response instead of crashing or
 * silently failing when a key is missing.
 */
export function getIntegrationStatus() {
  const groq = Boolean(process.env.GROQ_API_KEY);
  const google = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
  const classroom = google; // Classroom reuses the same Google OAuth client.
  const cloudinary = Boolean(
    process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
  );
  const email = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

  return {
    google: { configured: google, label: "Google Sign-In" },
    classroom: { configured: classroom, label: "Google Classroom" },
    cloudinary: { configured: cloudinary, label: "Avatar uploads (Cloudinary)" },
    email: { configured: email, label: "Transactional email" },
    ai: { configured: groq, label: `AI assistant (${process.env.GROQ_MODEL || "configured model"})` },
  };
}

export function logIntegrationStatus() {
  const status = getIntegrationStatus();
  console.log("\n[Integrations] Configuration status:");
  for (const [key, value] of Object.entries(status)) {
    console.log(`  - ${value.label}: ${value.configured ? "configured" : "NOT configured (using fallback behavior)"}`);
  }
  console.log("");
}
