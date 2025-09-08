import express from "express";
import morgan from "morgan";
import cors from "cors";
import { router as campaignRouter } from "./routes/campaigns";
import { notFoundHandler } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorHandler";
import { env } from "./config/env";

export function createApp() {
  const app = express();
  app.use(express.json({ limit: env.BODY_LIMIT }));
  app.use(morgan(env.LOG_FORMAT));
  app.use(
    cors({
      origin: "http://localhost:3001",
      credentials: true,
    }),
  );

  app.get("/health", (_req, res) => res.json({ ok: true }));
  app.get("/ready", (_req, res) => res.json({ ready: true }));

  app.use("/campaigns", campaignRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
