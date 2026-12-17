import { Router, type NextFunction, type Request, type Response } from "express";
import {
  NovelSearchQuerySchema,
  type PaginatedNovelsResponse,
  type TagDTO,
} from "@project1/shared";
import { listAllTags, searchNovels } from "./novels.service";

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