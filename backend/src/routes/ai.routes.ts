import { Router } from "express";
import * as ctrl from "../controllers/ai.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { requireAdmin } from "../middlewares/admin.middleware";
import { aiLimiter } from "../middlewares/rateLimit.middleware";

const router = Router();

// v1: AI features are admin-only.
router.use(requireAuth, requireAdmin, aiLimiter);
router.get("/report/monthly", ctrl.monthlyReport);

export default router;
