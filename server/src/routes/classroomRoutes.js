import { Router } from "express";
import * as classroomController from "../controllers/classroomController.js";
import { authenticate } from "../middleware/authenticate.js";

const router = Router();

// No top-level auth on the router: /callback is hit directly by Google and
// carries identity via the signed `state` param, not a bearer token.
router.get("/callback", classroomController.callback);

router.get("/status", authenticate, classroomController.getStatus);
router.get("/connect", authenticate, classroomController.connect);
router.post("/sync", authenticate, classroomController.sync);
router.delete("/disconnect", authenticate, classroomController.disconnect);
router.get("/courses", authenticate, classroomController.listCourses);
router.get("/assignments", authenticate, classroomController.listAssignments);

export default router;
