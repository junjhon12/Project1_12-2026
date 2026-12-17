import {
  Router,
  type CookieOptions,
  type NextFunction,
  type Request,
  type Response,
} from "express";
import {
  LoginInputSchema,
  RegisterInputSchema,
  type AuthResponse,
} from "@project1/shared";
import { env } from "../../config/env";
import {
  AUTH_COOKIE_NAME,
  requireAuth,
  type AuthenticatedRequest,
} from "../../middleware/requireAuth";
import {
  AuthError,
  loginUser,
  registerUser,
  signAuthToken,
} from "./auth.service";

export const authRouter = Router();

function getCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };
}

authRouter.post(
  "/register",
  async (
    req: Request,
    res: Response<AuthResponse | { error: string }>,
    next: NextFunction
  ) => {
    try {
      const input = RegisterInputSchema.parse(req.body);
      const user = await registerUser(input);
      const token = signAuthToken(user);

      res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
      res.status(201).json({ user });
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

authRouter.post(
  "/login",
  async (
    req: Request,
    res: Response<AuthResponse | { error: string }>,
    next: NextFunction
  ) => {
    try {
      const input = LoginInputSchema.parse(req.body);
      const user = await loginUser(input);
      const token = signAuthToken(user);

      res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions());
      res.json({ user });
    } catch (err: unknown) {
      if (err instanceof AuthError) {
        res.status(err.statusCode).json({ error: err.message });
        return;
      }
      next(err);
    }
  }
);

authRouter.post("/logout", (_req: Request, res: Response) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  res.json({ ok: true });
});

authRouter.get(
  "/me",
  requireAuth,
  (req: AuthenticatedRequest, res: Response<AuthResponse>) => {
    if (!req.user) {
      res.status(401).end();
      return;
    }
    res.json({ user: req.user });
  }
);