import { Request, Response } from "express";
import { Types } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { Expense } from "../models/Expense";
import { ApiError } from "../utils/ApiError";
import {
  CreateExpenseInput,
  UpdateExpenseInput,
} from "../validators/expense.validator";

export const createExpense = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CreateExpenseInput;
  const expense = await Expense.create({
    ...body,
    date: body.date ?? new Date(),
    user: req.user!.id,
  });
  res.status(201).json({ success: true, expense });
});

export const listExpenses = asyncHandler(async (req: Request, res: Response) => {
  const { from, to, category, page, limit } = req.query as unknown as {
    from?: Date;
    to?: Date;
    category?: string;
    page: number;
    limit: number;
  };

  const filter: Record<string, unknown> = { user: new Types.ObjectId(req.user!.id) };
  if (category) filter.category = category;
  if (from || to) {
    const date: Record<string, Date> = {};
    if (from) date.$gte = from;
    if (to) date.$lte = to;
    filter.date = date;
  }

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Expense.find(filter).sort({ date: -1 }).skip(skip).limit(limit).lean(),
    Expense.countDocuments(filter),
  ]);
  res.json({ success: true, items, total, page, limit });
});

export const getExpense = asyncHandler(async (req: Request, res: Response) => {
  const exp = await Expense.findOne({ _id: req.params.id, user: req.user!.id }).lean();
  if (!exp) throw new ApiError(404, "Expense not found");
  res.json({ success: true, expense: exp });
});

export const updateExpense = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as UpdateExpenseInput;
  const updated = await Expense.findOneAndUpdate(
    { _id: req.params.id, user: req.user!.id },
    body,
    { new: true }
  ).lean();
  if (!updated) throw new ApiError(404, "Expense not found");
  res.json({ success: true, expense: updated });
});

export const deleteExpense = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Expense.findOneAndDelete({
    _id: req.params.id,
    user: req.user!.id,
  }).lean();
  if (!deleted) throw new ApiError(404, "Expense not found");
  res.json({ success: true });
});

export const summary = asyncHandler(async (req: Request, res: Response) => {
  const userId = new Types.ObjectId(req.user!.id);
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLast = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLast = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [current, last] = await Promise.all([
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startOfMonth } } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startOfLast, $lte: endOfLast },
        },
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]),
  ]);

  const sum = (rows: { total: number }[]) =>
    rows.reduce((acc, r) => acc + r.total, 0);

  res.json({
    success: true,
    currentMonth: {
      total: sum(current),
      byCategory: current.map((r) => ({ category: r._id, total: r.total, count: r.count })),
    },
    lastMonth: {
      total: sum(last),
      byCategory: last.map((r) => ({ category: r._id, total: r.total })),
    },
  });
});
