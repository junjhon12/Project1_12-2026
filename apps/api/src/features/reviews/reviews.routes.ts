import { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { UpsertReviewInputSchema, type ReviewDTO } from "@project1/shared";
import {
  requireAuth,
  type AuthenticatedRequest,
} from "../../middleware/requireAuth";
import {
  ReviewError,
  deleteReview,
  listReviewsForNovel,
  upsertReview,
} from "./reviews.service";

export const reviewsRouter = Router();

const NovelIdParamSchema = z.coerce.number().int().positive();

reviewsRouter.get(
  "/novel/:novelId",
  async (req: Request, res: Response<ReviewDTO[]>, next: NextFunction) => {
    try {
      const novelId = NovelIdParamSchema.parse(req.params.novelId);
      const items = await listReviewsForNovel(novelId);
      res.json(items);
    } catch (err: unknown) {
      next(err);
    }
  }
);

reviewsRouter.put(
  "/novel/:novelId",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<ReviewDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const novelId = NovelIdParamSchema.parse(req.params.novelId);
      const input = UpsertReviewInputSchema.parse(req.body);
      const saved = await upsertReview(
        req.user.id,
        req.user.username,
        novelId,
        input
      );
      res.json(saved);
    } catch (err: unknown) {
      if (err instanceof ReviewError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

reviewsRouter.delete(
  "/novel/:novelId",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<{ ok: boolean } | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const novelId = NovelIdParamSchema.parse(req.params.novelId);
      const removed = await deleteReview(req.user.id, novelId);
      if (!removed) {
        res.status(404).json({ error: "Review not found" });
        return;
      }

      res.json({ ok: true });
    } catch (err: unknown) {
      next(err);
    }
  }
);