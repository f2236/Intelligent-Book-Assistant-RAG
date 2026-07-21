import { Router } from "express";
import * as configController from "../controllers/configController.js";

const router = Router();

router.get("/integrations", configController.getIntegrations);

export default router;
