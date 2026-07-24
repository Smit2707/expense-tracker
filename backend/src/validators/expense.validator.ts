import { z } from "zod";

const paymentModes = ["UPI", "Cash", "Credit Card", "Debit Card", "Bank Transfer", "Other"] as const;
const transactionTypes = ["spend", "receive"] as const;

export const createExpenseSchema = z.object({
  amount: z.number().nonnegative().max(1_000_000_000),
  category: z.string().min(1).max(60),
  paymentMode: z.enum(paymentModes).default("UPI"),
  transactionType: z.enum(transactionTypes).default("spend"),
  note: z.string().max(280).optional(),
  date: z.coerce.date().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const listExpensesQuery = z.object({
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  category: z.string().max(60).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
