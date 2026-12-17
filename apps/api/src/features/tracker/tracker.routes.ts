import { Router, type NextFunction, type Response } from "express";
import { z } from "zod";
import {
  TrackerQuerySchema,
  UpsertTrackerInputSchema,
  type TrackerEntryDTO,
  type TrackerLibraryItemDTO,
} from "@project1/shared";
import {
  requireAuth,
  type AuthenticatedRequest,
} from "../../middleware/requireAuth";
import {
  TrackerError,
  deleteTrackerEntry,
  incrementTrackerChapter,
  listUserTrackerEntries,
  upsertTrackerEntry,
} from "./tracker.service";

export const trackerRouter = Router();

const NovelIdParamSchema = z.coerce.number().int().positive();

trackerRouter.use(requireAuth);

trackerRouter.get(
  "/",
  async (
    req: AuthenticatedRequest,
    res: Response<TrackerLibraryItemDTO[]>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const query = TrackerQuerySchema.parse(req.query);
      const entries = await listUserTrackerEntries(req.user.id, query.status);
      res.json(entries);
    } catch (err: unknown) {
      next(err);
    }
  }
);

trackerRouter.put(
  "/:novelId",
  async (
    req: AuthenticatedRequest,
    res: Response<TrackerEntryDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const novelId = NovelIdParamSchema.parse(req.params.novelId);
      const input = UpsertTrackerInputSchema.parse(req.body);
      const entry = await upsertTrackerEntry(req.user.id, novelId, input);
      res.json(entry);
    } catch (err: unknown) {
      if (err instanceof TrackerError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

trackerRouter.post(
  "/:novelId/increment",
  async (
    req: AuthenticatedRequest,
    res: Response<TrackerEntryDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const novelId = NovelIdParamSchema.parse(req.params.novelId);
      const entry = await incrementTrackerChapter(req.user.id, novelId);
      res.json(entry);
    } catch (err: unknown) {
      if (err instanceof TrackerError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

trackerRouter.delete(
  "/:novelId",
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
      const removed = await deleteTrackerEntry(req.user.id, novelId);

      if (!removed) {
        res.status(404).json({ error: "Reading entry not found" });
        return;
      }

      res.json({ ok: true });
    } catch (err: unknown) {
      next(err);
    }
  }
);