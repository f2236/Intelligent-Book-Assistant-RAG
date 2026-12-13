import { Router } from "express";
import * as adminController from "../controllers/adminController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorize } from "../middleware/authorize.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { setStudentActiveValidator } from "../validators/adminValidators.js";

const router = Router();

router.use(authenticate, authorize("admin"));

router.get("/students", adminController.listStudents);
router.get("/feedback", adminController.listFeedback);
router.patch("/students/:id/status", setStudentActiveValidator, validateRequest, adminController.setStudentActive);
router.patch("/students/:id/verify-email", adminController.verifyStudentEmail);
router.post("/students/:id/reset-password", adminController.resetStudentPassword);
router.delete("/students/:id", adminController.deleteStudent);

export default router;
