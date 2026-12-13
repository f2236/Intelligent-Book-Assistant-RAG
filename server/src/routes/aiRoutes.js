import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import * as ai from "../controllers/aiController.js";

const router = Router();
router.use(authenticate);
router.post("/chat", ai.chat);
router.get("/chat/history", ai.chatHistory);
router.get("/plan/latest", ai.latestPlan);
router.post("/plan", ai.generatePlan);
router.patch("/plan/:planId/blocks/:blockId", ai.updatePlanBlock);
router.get("/wellness/recommendations", ai.getWellnessRecommendations);
router.post("/wellness/recommendations", ai.getWellnessRecommendations);
router.patch("/wellness/recommendations/:id", ai.rateWellnessRecommendation);
router.post("/study-recommendations", ai.studyRecommendations);
router.get("/course-videos", ai.courseVideos);
export default router;
