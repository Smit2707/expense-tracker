import { Router } from "express";
import * as ctrl from "../controllers/expense.controller";
import { requireAuth } from "../middlewares/auth.middleware";
import { validate } from "../middlewares/validate.middleware";
import {
  createExpenseSchema,
  updateExpenseSchema,
  listExpensesQuery,
} from "../validators/expense.validator";

const router = Router();

router.use(requireAuth);
router.get("/summary", ctrl.summary);
router.get("/", validate(listExpensesQuery, "query"), ctrl.listExpenses);
router.post("/", validate(createExpenseSchema), ctrl.createExpense);
router.get("/:id", ctrl.getExpense);
router.patch("/:id", validate(updateExpenseSchema), ctrl.updateExpense);
router.delete("/:id", ctrl.deleteExpense);

export default router;
