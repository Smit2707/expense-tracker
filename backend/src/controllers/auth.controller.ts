import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { User } from "../models/User";
import { BlacklistedToken } from "../models/BlacklistedToken";
import { hashPassword, verifyPassword } from "../utils/hash";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt";
import { setAuthCookies, clearAuthCookies } from "../utils/cookies";
import { ApiError } from "../utils/ApiError";
import { RegisterInput, LoginInput } from "../validators/auth.validator";

const toPublicUser = (u: { _id: unknown; name: string; email: string; role: string }) => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
});

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body as RegisterInput;

  const exists = await User.findOne({ email }).lean();
  if (exists) throw new ApiError(409, "Email already in use");

  const hashed = await hashPassword(password);
  const user = await User.create({ name, email, password: hashed, role: "user" });

  const payload = { id: String(user._id), email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  setAuthCookies(res, accessToken, refreshToken);

  res.status(201).json({ success: true, user: toPublicUser(user) });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body as LoginInput;

  const user = await User.findOne({ email }).select("+password");
  if (!user) throw new ApiError(401, "Invalid credentials");

  const ok = await verifyPassword(password, user.password);
  if (!ok) throw new ApiError(401, "Invalid credentials");

  const payload = { id: String(user._id), email: user.email, role: user.role };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  setAuthCookies(res, accessToken, refreshToken);

  res.json({ success: true, user: toPublicUser(user) });
});

export const logout = asyncHandler(async (req: Request, res: Response) => {
  const access = req.cookies?.accessToken as string | undefined;
  const refresh = req.cookies?.refreshToken as string | undefined;

  const now = Date.now();
  const accessExp = new Date(now + 15 * 60 * 1000);
  const refreshExp = new Date(now + 7 * 24 * 60 * 60 * 1000);

  const ops: Promise<unknown>[] = [];
  if (access) ops.push(BlacklistedToken.updateOne(
    { token: access }, { token: access, expiresAt: accessExp }, { upsert: true }
  ));
  if (refresh) ops.push(BlacklistedToken.updateOne(
    { token: refresh }, { token: refresh, expiresAt: refreshExp }, { upsert: true }
  ));
  await Promise.all(ops);

  clearAuthCookies(res);
  res.json({ success: true, message: "Logged out" });
});

export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = req.cookies?.refreshToken as string | undefined;
  if (!token) throw new ApiError(401, "Missing refresh token");

  const blacklisted = await BlacklistedToken.findOne({ token }).lean();
  if (blacklisted) throw new ApiError(401, "Refresh token revoked");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch {
    throw new ApiError(401, "Invalid refresh token");
  }

  const fresh = { id: payload.id, email: payload.email, role: payload.role };
  const accessToken = signAccessToken(fresh);
  const refreshToken = signRefreshToken(fresh);
  setAuthCookies(res, accessToken, refreshToken);

  res.json({ success: true });
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = await User.findById(req.user!.id).lean();
  if (!user) throw new ApiError(404, "User not found");
  res.json({ success: true, user: toPublicUser(user) });
});
