import { Router } from "express";
import * as goalController from "../controllers/goalController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createGoalValidator, updateGoalValidator } from "../validators/goalValidators.js";

const router = Router();

router.use(authenticate);

router.get("/", goalController.listGoals);
router.post("/", createGoalValidator, validateRequest, goalController.createGoal);
router.get("/:id", goalController.getGoal);
router.patch("/:id", updateGoalValidator, validateRequest, goalController.updateGoal);
router.delete("/:id", goalController.deleteGoal);

export default router;
