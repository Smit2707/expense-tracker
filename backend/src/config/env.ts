import dotenv from "dotenv";
dotenv.config();

const required = (key: string, fallback?: string): string => {
  const v = process.env[key] ?? fallback;
  if (!v) throw new Error(`Missing env: ${key}`);
  return v;
};

export const env = {
  port: Number(process.env.PORT ?? 5000),
  nodeEnv: process.env.NODE_ENV === "development" ? "development" : "production",
  clientUrl: process.env.CLIENT_URL ?? "http://localhost:5173",
  mongoUri: required("MONGO_URI", "mongodb://127.0.0.1:27017/spendwise"),
  jwtAccessSecret: required("JWT_ACCESS_SECRET", "dev_access_secret_change_me"),
  jwtRefreshSecret: required("JWT_REFRESH_SECRET", "dev_refresh_secret_change_me"),
  jwtAccessExpires: process.env.JWT_ACCESS_EXPIRES ?? "15m",
  jwtRefreshExpires: process.env.JWT_REFRESH_EXPIRES ?? "7d",
  adminEmail: process.env.ADMIN_EMAIL ?? "admin@spendwise.local",
  adminPassword: process.env.ADMIN_PASSWORD ?? "ChangeMe@123",
  adminName: process.env.ADMIN_NAME ?? "Admin",
  ai: {
    apiKey: process.env.AI_API_KEY ?? "",
    baseUrl: process.env.AI_BASE_URL ?? "https://api.openai.com/v1",
    model: process.env.AI_MODEL ?? "gpt-4o-mini",
  },
};

export const isProd = env.nodeEnv;
