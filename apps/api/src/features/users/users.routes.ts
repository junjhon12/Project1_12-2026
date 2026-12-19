import { Router, type NextFunction, type Request, type Response } from "express";
import type { PublicUserProfileDTO } from "@project1/shared";
import { getPublicUserProfile } from "./users.service";

export const usersRouter = Router();

usersRouter.get(
  "/:username",
  async (
    req: Request,
    res: Response<PublicUserProfileDTO | { error: string }>,
    next: NextFunction
  ) => {
    try {
      const rawUsername = req.params.username;
      const username = typeof rawUsername === "string" ? rawUsername.trim() : "";

      if (!username) {
        res.status(400).json({ error: "Invalid username" });
        return;
      }

      const profile = await getPublicUserProfile(username);
      if (!profile) {
        res.status(404).json({ error: "User not found" });
        return;
      }

      res.json(profile);
    } catch (err: unknown) {
      next(err);
    }
  }
);