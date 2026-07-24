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

  const [currentCategories, currentTotals, lastCategories, lastTotals] = await Promise.all([
    // Current month - only spend transactions by category
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startOfMonth }, transactionType: "spend" } },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 },
        },
      },
    ]),
    // Current month - totals (spend - receive)
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startOfMonth } } },
      {
        $group: {
          _id: "$transactionType",
          total: { $sum: "$amount" },
        },
      },
    ]),
    // Last month - only spend transactions by category
    Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startOfLast, $lte: endOfLast },
          transactionType: "spend",
        },
      },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]),
    // Last month - totals (spend - receive)
    Expense.aggregate([
      {
        $match: {
          user: userId,
          date: { $gte: startOfLast, $lte: endOfLast },
        },
      },
      {
        $group: {
          _id: "$transactionType",
          total: { $sum: "$amount" },
        },
      },
    ]),
  ]);

  const getBreakdown = (totals: { _id: string; total: number }[]) => {
    const spend = totals.find((t) => t._id === "spend")?.total ?? 0;
    const receive = totals.find((t) => t._id === "receive")?.total ?? 0;
    return { spend, receive, net: spend - receive };
  };

  const currentBreakdown = getBreakdown(currentTotals);
  const lastBreakdown = getBreakdown(lastTotals);

  res.json({
    success: true,
    currentMonth: {
      total: currentBreakdown.net,
      spend: currentBreakdown.spend,
      receive: currentBreakdown.receive,
      byCategory: currentCategories.map((r) => ({ category: r._id, total: r.total, count: r.count })),
    },
    lastMonth: {
      total: lastBreakdown.net,
      spend: lastBreakdown.spend,
      receive: lastBreakdown.receive,
      byCategory: lastCategories.map((r) => ({ category: r._id, total: r.total })),
    },
  });
});
