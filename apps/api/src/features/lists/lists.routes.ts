import { Router, type NextFunction, type Request, type Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import {
  AddListItemInputSchema,
  CreateListInputSchema,
  UpdateListInputSchema,
  type ListDetailDTO,
  type ListSummaryDTO,
} from "@project1/shared";
import { env } from "../../config/env";
import {
  AUTH_COOKIE_NAME,
  requireAuth,
  type AuthenticatedRequest,
} from "../../middleware/requireAuth";
import {
  ListError,
  addOrUpdateListItem,
  createList,
  deleteList,
  getListDetail,
  listPublicLists,
  listUserLists,
  removeListItem,
  updateList,
} from "./lists.service";

export const listsRouter = Router();

const NumericIdParamSchema = z.coerce.number().int().positive();
const OptionalTokenSubSchema = z.object({
  sub: z.coerce.number().int().positive(),
});

function getOptionalUserId(req: Request): number | undefined {
  const rawToken: unknown = req.cookies?.[AUTH_COOKIE_NAME];
  if (typeof rawToken !== "string" || rawToken.length === 0) {
    return undefined;
  }

  try {
    const decoded: unknown = jwt.verify(rawToken, env.JWT_SECRET);
    const parsed = OptionalTokenSubSchema.safeParse(decoded);
    return parsed.success ? parsed.data.sub : undefined;
  } catch {
    return undefined;
  }
}

listsRouter.get(
  "/",
  async (_req: Request, res: Response<ListSummaryDTO[]>, next: NextFunction) => {
    try {
      const publicLists = await listPublicLists();
      res.json(publicLists);
    } catch (err: unknown) {
      next(err);
    }
  }
);

listsRouter.get(
  "/me",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<ListSummaryDTO[]>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const mine = await listUserLists(req.user.id);
      res.json(mine);
    } catch (err: unknown) {
      next(err);
    }
  }
);

listsRouter.get(
  "/:listId",
  async (
    req: Request,
    res: Response<ListDetailDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      const listId = NumericIdParamSchema.parse(req.params.listId);
      const viewerUserId = getOptionalUserId(req);
      const detail = await getListDetail(listId, viewerUserId);
      res.json(detail);
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

listsRouter.post(
  "/",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<ListSummaryDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const input = CreateListInputSchema.parse(req.body);
      const created = await createList(req.user.id, req.user.username, input);
      res.status(201).json(created);
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

listsRouter.patch(
  "/:listId",
  requireAuth,
  async (
    req: AuthenticatedRequest,
    res: Response<ListSummaryDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        res.status(401).end();
        return;
      }

      const listId = NumericIdParamSchema.parse(req.params.listId);
      const input = UpdateListInputSchema.parse(req.body);
      const updated = await updateList(req.user.id, listId, input);
      res.json(updated);
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

listsRouter.delete(
  "/:listId",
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

      const listId = NumericIdParamSchema.parse(req.params.listId);
      await deleteList(req.user.id, listId);
      res.json({ ok: true });
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

listsRouter.post(
  "/:listId/items",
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

      const listId = NumericIdParamSchema.parse(req.params.listId);
      const input = AddListItemInputSchema.parse(req.body);
      await addOrUpdateListItem(req.user.id, listId, input);
      res.status(201).json({ ok: true });
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

listsRouter.delete(
  "/:listId/items/:novelId",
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

      const listId = NumericIdParamSchema.parse(req.params.listId);
      const novelId = NumericIdParamSchema.parse(req.params.novelId);
      await removeListItem(req.user.id, listId, novelId);
      res.json({ ok: true });
    } catch (err: unknown) {
      if (err instanceof ListError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);