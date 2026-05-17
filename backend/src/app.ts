import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import routes from "./routes";
import { env, isProd } from "./config/env";
import { errorHandler, notFound } from "./middlewares/error.middleware";
import { globalLimiter } from "./middlewares/rateLimit.middleware";

export const buildApp = () => {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.clientUrl,
      credentials: true,
    })
  );
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());
  app.use(morgan(isProd ? "combined" : "dev"));
  app.use(globalLimiter);

  app.get("/api/health", (_req, res) => res.json({ ok: true, ts: Date.now() }));
  app.use("/api", routes);

  app.use(notFound);
  app.use(errorHandler);
  return app;
};
