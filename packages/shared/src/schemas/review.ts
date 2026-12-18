import { z } from "zod";

export const UpsertReviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(10),
  body: z
    .string()
    .trim()
    .min(10, "Review must be at least 10 characters")
    .max(2000, "Review must be at most 2000 characters"),
});

export const ReviewSchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  username: z.string(),
  novelId: z.number().int().positive(),
  rating: z.number().int().min(1).max(10),
  body: z.string(),
  createdAt: z.string(),
});

export type UpsertReviewInput = z.infer<typeof UpsertReviewInputSchema>;
export type ReviewDTO = z.infer<typeof ReviewSchema>;