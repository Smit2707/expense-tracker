import { Router } from "express";
import * as ctrl from "../controllers/user.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/admin.middleware";

const router = Router();
router.use(requireAuth, requireAdmin);
router.get("/", ctrl.listUsers);
export default router;
