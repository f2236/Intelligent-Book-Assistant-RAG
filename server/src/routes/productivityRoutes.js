import { Router } from "express";
import { authenticate } from "../middleware/authenticate.js";
import * as productivity from "../controllers/productivityController.js";

const router = Router();
router.use(authenticate);
router.get("/focus", productivity.focusSummary);
router.post("/focus", productivity.logFocusSession);
router.get("/analytics", productivity.analytics);
router.get("/reports", productivity.listReports);
router.post("/reports/generate", productivity.generateReport);
export default router;
