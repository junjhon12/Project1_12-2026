import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { UserRoleSchema, type AuthUser } from "@project1/shared";
import { env } from "../config/env";

export const AUTH_COOKIE_NAME = "wnt_session";

const TokenPayloadSchema = z.object({
  sub: z.coerce.number().int().positive(),
  username: z.string(),
  email: z.string().email(),
  role: UserRoleSchema,
});

export interface AuthenticatedRequest extends Request {
  user?: AuthUser;
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const rawToken: unknown = req.cookies?.[AUTH_COOKIE_NAME];

  if (typeof rawToken !== "string" || rawToken.length === 0) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  try {
    const decoded: unknown = jwt.verify(rawToken, env.JWT_SECRET);
    const parsed = TokenPayloadSchema.safeParse(decoded);

    if (!parsed.success) {
      res.status(401).json({ error: "Invalid session token" });
      return;
    }

    req.user = {
      id: parsed.data.sub,
      username: parsed.data.username,
      email: parsed.data.email,
      role: parsed.data.role,
    };

    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired session token" });
  }
}