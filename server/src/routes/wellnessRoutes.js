import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import * as wellness from "../controllers/wellnessController.js";

const router = Router();
router.use(authenticate);
router.get("/history", wellness.history);
router.get("/insights", wellness.insights);
router.post("/checkin", wellness.checkIn);
router.get("/resets", wellness.resetHistory);
router.post("/resets", wellness.logReset);
export default router;
