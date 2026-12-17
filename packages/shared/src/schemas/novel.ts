import { z } from "zod";

export const NovelStatusSchema = z.enum([
  "ongoing",
  "completed",
  "hiatus",
  "dropped",
]);

export const TagCategorySchema = z.enum(["genre", "trope", "warning"]);

export const NovelSortSchema = z.enum([
  "rating",
  "chapters",
  "recent",
  "title",
]);

export const TagSchema = z.object({
  id: z.number().int().positive(),
  name: z.string(),
  slug: z.string(),
  category: TagCategorySchema,
});

export const NovelSummarySchema = z.object({
  id: z.number().int().positive(),
  slug: z.string(),
  title: z.string(),
  authorName: z.string(),
  synopsis: z.string(),
  status: NovelStatusSchema,
  chapterCount: z.number().int().nonnegative(),
  sourcePlatform: z.string(),
  sourceUrl: z.string(),
  coverUrl: z.string().nullable(),
  averageRating: z.string(),
  ratingCount: z.number().int().nonnegative(),
  lastChapterAt: z.string(),
  tags: z.array(TagSchema),
});

const stringArrayFromQuery = z.preprocess((val: unknown) => {
  if (typeof val === "string") {
    return val
      .split(",")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
  }
  if (Array.isArray(val)) {
    return val
      .filter((item): item is string => typeof item === "string")
      .map((s) => s.trim().toLowerCase())
      .filter((s) => s.length > 0);
  }
  return [];
}, z.array(z.string()));

export const NovelSearchQuerySchema = z.object({
  q: z.string().trim().max(100).optional(),
  includeTags: stringArrayFromQuery.default([]),
  excludeTags: stringArrayFromQuery.default([]),
  status: NovelStatusSchema.optional(),
  minChapters: z.coerce.number().int().nonnegative().optional(),
  sort: NovelSortSchema.default("rating"),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export const PaginatedNovelsResponseSchema = z.object({
  items: z.array(NovelSummarySchema),
  pagination: z.object({
    page: z.number().int().positive(),
    limit: z.number().int().positive(),
    total: z.number().int().nonnegative(),
    totalPages: z.number().int().nonnegative(),
  }),
});

export type NovelStatus = z.infer<typeof NovelStatusSchema>;
export type TagCategory = z.infer<typeof TagCategorySchema>;
export type NovelSort = z.infer<typeof NovelSortSchema>;
export type TagDTO = z.infer<typeof TagSchema>;
export type NovelSummary = z.infer<typeof NovelSummarySchema>;
export type NovelSearchQuery = z.infer<typeof NovelSearchQuerySchema>;
export type PaginatedNovelsResponse = z.infer<typeof PaginatedNovelsResponseSchema>;