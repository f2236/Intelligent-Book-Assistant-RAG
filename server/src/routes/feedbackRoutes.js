import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import { submitFeedback } from "../controllers/feedbackController.js";

const router = Router();
router.post("/", authenticate, submitFeedback);
export default router;
