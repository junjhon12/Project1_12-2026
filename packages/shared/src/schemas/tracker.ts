import { z } from "zod";
import { NovelStatusSchema } from "./novel";

export const ReadingStatusSchema = z.enum([
  "reading",
  "plan_to_read",
  "completed",
  "on_hold",
  "dropped",
]);

export const UpsertTrackerInputSchema = z.object({
  status: ReadingStatusSchema,
  currentChapter: z.coerce.number().int().nonnegative().default(0),
  score: z.coerce.number().int().min(1).max(10).nullable().optional(),
});

export const TrackerEntrySchema = z.object({
  userId: z.number().int().positive(),
  novelId: z.number().int().positive(),
  status: ReadingStatusSchema,
  currentChapter: z.number().int().nonnegative(),
  score: z.number().int().min(1).max(10).nullable(),
  updatedAt: z.string(),
});

export const TrackerLibraryItemSchema = TrackerEntrySchema.extend({
  novel: z.object({
    id: z.number().int().positive(),
    slug: z.string(),
    title: z.string(),
    authorName: z.string(),
    status: NovelStatusSchema,
    chapterCount: z.number().int().nonnegative(),
    sourcePlatform: z.string(),
    sourceUrl: z.string(),
    coverUrl: z.string().nullable(),
    averageRating: z.string(),
  }),
});

export const TrackerQuerySchema = z.object({
  status: ReadingStatusSchema.optional(),
});

export type ReadingStatus = z.infer<typeof ReadingStatusSchema>;
export type UpsertTrackerInput = z.infer<typeof UpsertTrackerInputSchema>;
export type TrackerEntryDTO = z.infer<typeof TrackerEntrySchema>;
export type TrackerLibraryItemDTO = z.infer<typeof TrackerLibraryItemSchema>;
export type TrackerQuery = z.infer<typeof TrackerQuerySchema>;