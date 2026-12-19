import { z } from "zod";
import { NovelStatusSchema } from "./novel";

export const CreateListInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters")
    .max(140, "Title must be at most 140 characters"),
  description: z.string().trim().max(1000).nullable().optional(),
  isPublic: z.boolean().default(true),
});

export const UpdateListInputSchema = CreateListInputSchema.partial().refine(
  (data) =>
    data.title !== undefined ||
    data.description !== undefined ||
    data.isPublic !== undefined,
  { message: "Provide at least one field to update" }
);

export const AddListItemInputSchema = z.object({
  novelId: z.coerce.number().int().positive(),
  note: z.string().trim().max(500).nullable().optional(),
});

export const ListSummarySchema = z.object({
  id: z.number().int().positive(),
  userId: z.number().int().positive(),
  username: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  isPublic: z.boolean(),
  itemCount: z.number().int().nonnegative(),
  createdAt: z.string(),
});

export const ListItemDetailSchema = z.object({
  listId: z.number().int().positive(),
  novelId: z.number().int().positive(),
  note: z.string().nullable(),
  addedAt: z.string(),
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

export const ListDetailSchema = ListSummarySchema.extend({
  items: z.array(ListItemDetailSchema),
});

export type CreateListInput = z.infer<typeof CreateListInputSchema>;
export type UpdateListInput = z.infer<typeof UpdateListInputSchema>;
export type AddListItemInput = z.infer<typeof AddListItemInputSchema>;
export type ListSummaryDTO = z.infer<typeof ListSummarySchema>;
export type ListItemDetailDTO = z.infer<typeof ListItemDetailSchema>;
export type ListDetailDTO = z.infer<typeof ListDetailSchema>;