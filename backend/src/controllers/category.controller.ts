import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { Category } from "../models/Category";
import { ApiError } from "../utils/ApiError";
import { CategoryInput } from "../validators/category.validator";
import { defaultCategories } from "../constants/categories";

export const listCategories = asyncHandler(async (req: Request, res: Response) => {
  const items = await Category.find({ user: req.user!.id }).sort({ name: 1 }).lean();
  res.json({ success: true, items, defaults: defaultCategories });
});

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as CategoryInput;
  try {
    const cat = await Category.create({ ...body, user: req.user!.id });
    res.status(201).json({ success: true, category: cat });
  } catch (e) {
    const err = e as { code?: number };
    if (err.code === 11000) throw new ApiError(409, "Category already exists");
    throw e;
  }
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
  const deleted = await Category.findOneAndDelete({
    _id: req.params.id,
    user: req.user!.id,
  }).lean();
  if (!deleted) throw new ApiError(404, "Category not found");
  res.json({ success: true });
});
