import { Router } from "express";
import * as authController from "../controllers/authController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { authLimiter } from "../middleware/rateLimiters.js";
import { authenticate } from "../middleware/authenticate.js";
import {
  registerValidator,
  loginValidator,
  emailOnlyValidator,
  resetPasswordValidator,
  directResetPasswordValidator,
  verifyEmailValidator,
  changePasswordValidator,
} from "../validators/authValidators.js";

const router = Router();

router.post("/register", authLimiter, registerValidator, validateRequest, authController.register);
router.post("/login", authLimiter, loginValidator, validateRequest, authController.login);
router.post("/admin-login", authLimiter, loginValidator, validateRequest, authController.adminLogin);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);
router.post("/logout-all", authenticate, authController.logoutAllDevices);
router.patch(
  "/change-password",
  authenticate,
  authLimiter,
  changePasswordValidator,
  validateRequest,
  authController.changePassword
);

router.get("/verify-email/:token", verifyEmailValidator, validateRequest, authController.verifyEmail);
router.post("/resend-verification", authLimiter, emailOnlyValidator, validateRequest, authController.resendVerification);

router.post("/forgot-password", authLimiter, emailOnlyValidator, validateRequest, authController.forgotPassword);
router.post("/reset-password/:token", authLimiter, resetPasswordValidator, validateRequest, authController.resetPassword);
router.post(
  "/reset-password-direct",
  authLimiter,
  directResetPasswordValidator,
  validateRequest,
  authController.resetPasswordDirect
);

router.get("/google", authController.googleAuth);
router.get("/google/callback", authController.googleCallback);

export default router;
