import { Request, Response } from "express";
import { Types } from "mongoose";
import { asyncHandler } from "../utils/asyncHandler";
import { Expense } from "../models/Expense";
import { generateMonthlyReport, MonthlyComparison } from "../services/ai.service";

export const monthlyReport = asyncHandler(async (req: Request, res: Response) => {
  // Admin-only (enforced by route middleware).
  const userId = new Types.ObjectId(req.user!.id);
  const now = new Date();
  const startCurrent = new Date(now.getFullYear(), now.getMonth(), 1);
  const startLast = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endLast = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

  const [current, last] = await Promise.all([
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startCurrent } } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]),
    Expense.aggregate([
      { $match: { user: userId, date: { $gte: startLast, $lte: endLast } } },
      { $group: { _id: "$category", total: { $sum: "$amount" } } },
    ]),
  ]);

  const map = (rows: { _id: string; total: number }[]) =>
    rows.map((r) => ({ category: r._id, total: r.total }));

  const data: MonthlyComparison = {
    currentMonthTotal: current.reduce((a, r) => a + r.total, 0),
    lastMonthTotal: last.reduce((a, r) => a + r.total, 0),
    currentByCategory: map(current),
    lastByCategory: map(last),
  };

  const report = await generateMonthlyReport(data);
  res.json({ success: true, data, report });
});
