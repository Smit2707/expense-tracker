import { Router } from "express";
import * as ctrl from "../controllers/category.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import { categorySchema } from "../validators/category.validator";

const router = Router();

router.use(requireAuth);
router.get("/", ctrl.listCategories);
router.post("/", validate(categorySchema), ctrl.createCategory);
router.delete("/:id", ctrl.deleteCategory);

export default router;
