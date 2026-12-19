import { z } from "zod";
import { UserRoleSchema } from "./auth";
import { ListSummarySchema } from "./list";

export const ProfileReadingStatsSchema = z.object({
  totalTracked: z.number().int().nonnegative(),
  reading: z.number().int().nonnegative(),
  completed: z.number().int().nonnegative(),
  planToRead: z.number().int().nonnegative(),
  onHold: z.number().int().nonnegative(),
  dropped: z.number().int().nonnegative(),
  chaptersRead: z.number().int().nonnegative(),
});

export const ProfileReviewItemSchema = z.object({
  id: z.number().int().positive(),
  rating: z.number().int().min(1).max(10),
  body: z.string(),
  createdAt: z.string(),
  novel: z.object({
    id: z.number().int().positive(),
    slug: z.string(),
    title: z.string(),
  }),
});

export const PublicUserProfileSchema = z.object({
  user: z.object({
    id: z.number().int().positive(),
    username: z.string(),
    role: UserRoleSchema,
    createdAt: z.string(),
  }),
  stats: ProfileReadingStatsSchema,
  reviews: z.array(ProfileReviewItemSchema),
  publicLists: z.array(ListSummarySchema),
});

export type ProfileReadingStats = z.infer<typeof ProfileReadingStatsSchema>;
export type ProfileReviewItemDTO = z.infer<typeof ProfileReviewItemSchema>;
export type PublicUserProfileDTO = z.infer<typeof PublicUserProfileSchema>;