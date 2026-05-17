import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { User } from "../models/User";

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
  res.json({ success: true, users });
});
