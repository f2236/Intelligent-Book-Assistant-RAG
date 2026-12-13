import { Router } from "express";
import * as taskController from "../controllers/taskController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { createTaskValidator, updateTaskValidator, listTaskValidator } from "../validators/taskValidators.js";

const router = Router();

router.use(authenticate);

router.get("/", listTaskValidator, validateRequest, taskController.listTasks);
router.post("/", createTaskValidator, validateRequest, taskController.createTask);
router.get("/:id", taskController.getTask);
router.patch("/:id", updateTaskValidator, validateRequest, taskController.updateTask);
router.patch("/:id/complete", taskController.completeTask);
router.post("/:id/create-goal", taskController.createGoalFromTask);
router.delete("/:id", taskController.deleteTask);

export default router;
