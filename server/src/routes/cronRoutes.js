import { timingSafeEqual } from "node:crypto";
import { Router } from "express";
import asyncHandler from "express-async-handler";
import { runVercelDailyJobs, runVercelWeeklyJobs } from "../jobs/index.js";

const router = Router();

function requireCronSecret(req, res, next) {
  const secret = process.env.CRON_SECRET;
  const authorization = req.get("authorization") || "";
  const expected = secret ? `Bearer ${secret}` : "";
  const actualBuffer = Buffer.from(authorization);
  const expectedBuffer = Buffer.from(expected);
  if (!secret || actualBuffer.length !== expectedBuffer.length || !timingSafeEqual(actualBuffer, expectedBuffer)) {
    return res.status(secret ? 401 : 503).json({ success: false, message: "Scheduled jobs are not authorized." });
  }
  next();
}

router.get("/daily", requireCronSecret, asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await runVercelDailyJobs() });
}));

router.get("/weekly", requireCronSecret, asyncHandler(async (_req, res) => {
  res.json({ success: true, data: await runVercelWeeklyJobs() });
}));

export default router;
