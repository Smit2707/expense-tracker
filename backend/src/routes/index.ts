import { Router } from "express";
import authRoutes from "./auth.routes";
import expenseRoutes from "./expense.routes";
import categoryRoutes from "./category.routes";
import userRoutes from "./user.routes";
import aiRoutes from "./ai.routes";

const router = Router();
router.use("/auth", authRoutes);
router.use("/expenses", expenseRoutes);
router.use("/categories", categoryRoutes);
router.use("/users", userRoutes);
router.use("/ai", aiRoutes);

export default router;
