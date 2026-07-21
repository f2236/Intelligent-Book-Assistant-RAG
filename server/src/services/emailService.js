import nodemailer from "nodemailer";
import { getIntegrationStatus } from "../config/integrations.js";

let transporter = null;

function getTransporter() {
  if (!getIntegrationStatus().email.configured) return null;
  if (transporter) return transporter;

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  return transporter;
}

/**
 * Sends an email if SMTP is configured; otherwise logs it to the console so
 * auth flows (verification, password reset) remain testable without real
 * credentials.
 */
export async function sendEmail({ to, subject, html, text }) {
  const client = getTransporter();

  if (!client) {
    console.log("\n[Email:DEV] SMTP not configured — logging email instead of sending:");
    console.log(`  To:      ${to}`);
    console.log(`  Subject: ${subject}`);
    console.log(`  Body:    ${text || html}\n`);
    return { delivered: false, dev: true };
  }

  await client.sendMail({ from: process.env.EMAIL_FROM || "NeuroNest <no-reply@neuronest.app>", to, subject, html, text });
  return { delivered: true, dev: false };
}

export function verificationEmailTemplate({ name, verifyUrl }) {
  return {
    subject: "Verify your NeuroNest account",
    text: `Hi ${name}, verify your email: ${verifyUrl}`,
    html: `<p>Hi ${name},</p><p>Welcome to NeuroNest. Verify your email to get started:</p><p><a href="${verifyUrl}">${verifyUrl}</a></p><p>This link expires in 24 hours.</p>`,
  };
}

export function passwordResetEmailTemplate({ name, resetUrl }) {
  return {
    subject: "Reset your NeuroNest password",
    text: `Hi ${name}, reset your password: ${resetUrl}`,
    html: `<p>Hi ${name},</p><p>We received a request to reset your password.</p><p><a href="${resetUrl}">${resetUrl}</a></p><p>If you didn't request this, you can ignore this email. This link expires in 1 hour.</p>`,
  };
}
