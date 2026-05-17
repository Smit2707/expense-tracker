import { Request, Response, NextFunction } from "express";
import { verifyAccessToken } from "../utils/jwt";
import { BlacklistedToken } from "../models/BlacklistedToken";
import { ApiError } from "../utils/ApiError";

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
) => {
  try {
    const token = req.cookies?.accessToken as string | undefined;
    if (!token) throw new ApiError(401, "Not authenticated");

    const blacklisted = await BlacklistedToken.findOne({ token }).lean();
    if (blacklisted) throw new ApiError(401, "Token revoked");

    const payload = verifyAccessToken(token);
    req.user = { id: payload.id, email: payload.email, role: payload.role };
    next();
  } catch (err) {
    if (err instanceof ApiError) return next(err);
    next(new ApiError(401, "Invalid or expired token"));
  }
};
