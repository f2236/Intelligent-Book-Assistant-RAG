import { Router } from "express";
import authRoutes from "./authRoutes.js";
import userRoutes from "./userRoutes.js";
import taskRoutes from "./taskRoutes.js";
import goalRoutes from "./goalRoutes.js";
import notificationRoutes from "./notificationRoutes.js";
import classroomRoutes from "./classroomRoutes.js";
import configRoutes from "./configRoutes.js";
import adminRoutes from "./adminRoutes.js";
import aiRoutes from "./aiRoutes.js";
import wellnessRoutes from "./wellnessRoutes.js";
import productivityRoutes from "./productivityRoutes.js";
import feedbackRoutes from "./feedbackRoutes.js";
import cronRoutes from "./cronRoutes.js";

const router = Router();

router.get("/health", (_req, res) => res.json({ success: true, message: "NeuroNest API is healthy" }));

router.use("/auth", authRoutes);
router.use("/users", userRoutes);
router.use("/tasks", taskRoutes);
router.use("/goals", goalRoutes);
router.use("/notifications", notificationRoutes);
router.use("/classroom", classroomRoutes);
router.use("/config", configRoutes);
router.use("/admin", adminRoutes);
router.use("/ai", aiRoutes);
router.use("/wellness", wellnessRoutes);
router.use("/productivity", productivityRoutes);
router.use("/feedback", feedbackRoutes);
router.use("/internal/cron", cronRoutes);

export default router;
