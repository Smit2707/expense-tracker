import { Request, Response, NextFunction } from "express";
import { ApiError } from "../utils/ApiError";

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  if (req.user?.role !== "admin") {
    return next(new ApiError(403, "Admin access required"));
  }
  next();
};
