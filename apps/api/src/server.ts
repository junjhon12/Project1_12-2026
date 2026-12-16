import cors from "cors";
import express, { type Request, type Response } from "express";
import type { HealthResponse } from "@project1/shared";
import { env } from "./config/env";

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());

app.get("/api/health", (_req: Request, res: Response<HealthResponse>) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.listen(env.PORT, () => {
  console.log(`API running at http://localhost:${env.PORT}`);
});