import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Request, type Response } from "express";
import type { HealthResponse } from "@project1/shared";
import { env } from "./config/env";
import { authRouter } from "./features/auth/auth.routes";
import { novelsRouter } from "./features/novels/novels.routes";
import { trackerRouter } from "./features/tracker/tracker.routes";
import { errorHandler } from "./middleware/errorHandler";
import { reviewsRouter } from "./features/reviews/reviews.routes";
import { listsRouter } from "./features/lists/lists.routes";
import { usersRouter } from "./features/users/users.routes";

const app = express();

app.use(cors({ origin: env.CORS_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get("/api/health", (_req: Request, res: Response<HealthResponse>) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/auth", authRouter);
app.use("/api/novels", novelsRouter);
app.use("/api/tracker", trackerRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/lists", listsRouter);
app.use("/api/users", usersRouter);

app.use(errorHandler);

app.listen(env.PORT, () => {
  console.log(`API running at http://localhost:${env.PORT}`);
});