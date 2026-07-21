import { Router } from "express";
import * as userController from "../controllers/userController.js";
import { authenticate } from "../middleware/authenticate.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { uploadAvatar } from "../middleware/upload.js";
import { updateMeValidator } from "../validators/userValidators.js";

const router = Router();

router.use(authenticate);

router.get("/me", userController.getMe);
router.patch("/me", updateMeValidator, validateRequest, userController.updateMe);
router.post("/me/avatar", uploadAvatar, userController.uploadAvatar);
router.delete("/me", userController.deleteMe);

export default router;
