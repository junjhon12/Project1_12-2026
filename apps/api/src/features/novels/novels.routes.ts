import { Router, type NextFunction, type Request, type Response } from "express";
import {
  CreateNovelInputSchema,
  NovelSearchQuerySchema,
  type NovelSummary,
  type PaginatedNovelsResponse,
  type TagDTO,
} from "@project1/shared";
import {
  requireAuth,
  type AuthenticatedRequest,
} from "../../middleware/requireAuth";
import {
  NovelError,
  createNovel,
  getNovelBySlug,
  listAllTags,
  searchNovels,
} from "./novels.service";

export const novelsRouter = Router();

novelsRouter.get(
  "/tags",
  async (_req: Request, res: Response<TagDTO[]>, next: NextFunction) => {
    try {
      const allTags = await listAllTags();
      res.json(allTags);
    } catch (err: unknown) {
      next(err);
    }
  }
);

novelsRouter.get(
  "/:slug",
  async (
    req: Request,
    res: Response<NovelSummary | { error: string }>,
    next: NextFunction
  ) => {
    try {
      const rawSlug = req.params.slug;
      const slug =
        typeof rawSlug === "string" ? rawSlug.trim().toLowerCase() : "";

      if (!slug) {
        res.status(400).json({ error: "Invalid novel slug" });
        return;
      }

      const novel = await getNovelBySlug(slug);
      if (!novel) {
        res.status(404).json({ error: "Novel not found" });
        return;
      }

      res.json(novel);
    } catch (err: unknown) {
      next(err);
    }
  }
);

novelsRouter.get(
  "/",
  async (
    req: Request,
    res: Response<PaginatedNovelsResponse>,
    next: NextFunction
  ) => {
    try {
      const filters = NovelSearchQuerySchema.parse(req.query);
      const result = await searchNovels(filters);
      res.json(result);
    } catch (err: unknown) {
      next(err);
    }
  }
);

novelsRouter.post(
  "/",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<NovelSummary | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const input = CreateNovelInputSchema.parse(req.body);
      const created = await createNovel(input);
      res.status(201).json(created);
    } catch (err: unknown) {
      if (err instanceof NovelError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);