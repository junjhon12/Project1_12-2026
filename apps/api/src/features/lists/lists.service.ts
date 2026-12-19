import { and, count, desc, eq } from "drizzle-orm";
import type {
  AddListItemInput,
  CreateListInput,
  ListDetailDTO,
  ListItemDetailDTO,
  ListSummaryDTO,
  UpdateListInput,
} from "@project1/shared";
import { db } from "../../db/client";
import { listItems, lists, novels, users } from "../../db/schema";

export class ListError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ListError";
    this.statusCode = statusCode;
  }
}

export async function listPublicLists(): Promise<ListSummaryDTO[]> {
  const rows = await db
    .select({
      id: lists.id,
      userId: lists.userId,
      username: users.username,
      title: lists.title,
      description: lists.description,
      isPublic: lists.isPublic,
      createdAt: lists.createdAt,
      itemCount: count(listItems.novelId),
    })
    .from(lists)
    .innerJoin(users, eq(lists.userId, users.id))
    .leftJoin(listItems, eq(lists.id, listItems.listId))
    .where(eq(lists.isPublic, true))
    .groupBy(lists.id, users.username)
    .orderBy(desc(lists.createdAt));

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    username: row.username,
    title: row.title,
    description: row.description,
    isPublic: row.isPublic,
    itemCount: row.itemCount,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function listUserLists(userId: number): Promise<ListSummaryDTO[]> {
  const rows = await db
    .select({
      id: lists.id,
      userId: lists.userId,
      username: users.username,
      title: lists.title,
      description: lists.description,
      isPublic: lists.isPublic,
      createdAt: lists.createdAt,
      itemCount: count(listItems.novelId),
    })
    .from(lists)
    .innerJoin(users, eq(lists.userId, users.id))
    .leftJoin(listItems, eq(lists.id, listItems.listId))
    .where(eq(lists.userId, userId))
    .groupBy(lists.id, users.username)
    .orderBy(desc(lists.createdAt));

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    username: row.username,
    title: row.title,
    description: row.description,
    isPublic: row.isPublic,
    itemCount: row.itemCount,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function getListDetail(
  listId: number,
  viewerUserId?: number
): Promise<ListDetailDTO> {
  const [header] = await db
    .select({
      id: lists.id,
      userId: lists.userId,
      username: users.username,
      title: lists.title,
      description: lists.description,
      isPublic: lists.isPublic,
      createdAt: lists.createdAt,
    })
    .from(lists)
    .innerJoin(users, eq(lists.userId, users.id))
    .where(eq(lists.id, listId))
    .limit(1);

  if (!header) {
    throw new ListError("List not found", 404);
  }

  if (!header.isPublic && header.userId !== viewerUserId) {
    throw new ListError("This list is private", 403);
  }

  const itemRows = await db
    .select({
      listId: listItems.listId,
      novelId: listItems.novelId,
      note: listItems.note,
      addedAt: listItems.addedAt,
      novelIdCol: novels.id,
      novelSlug: novels.slug,
      novelTitle: novels.title,
      novelAuthorName: novels.authorName,
      novelStatus: novels.status,
      novelChapterCount: novels.chapterCount,
      novelSourcePlatform: novels.sourcePlatform,
      novelSourceUrl: novels.sourceUrl,
      novelCoverUrl: novels.coverUrl,
      novelAvgRating: novels.avgRating,
    })
    .from(listItems)
    .innerJoin(novels, eq(listItems.novelId, novels.id))
    .where(eq(listItems.listId, listId))
    .orderBy(desc(listItems.addedAt));

  const items: ListItemDetailDTO[] = itemRows.map((row) => ({
    listId: row.listId,
    novelId: row.novelId,
    note: row.note,
    addedAt: row.addedAt.toISOString(),
    novel: {
      id: row.novelIdCol,
      slug: row.novelSlug,
      title: row.novelTitle,
      authorName: row.novelAuthorName,
      status: row.novelStatus,
      chapterCount: row.novelChapterCount,
      sourcePlatform: row.novelSourcePlatform,
      sourceUrl: row.novelSourceUrl,
      coverUrl: row.novelCoverUrl,
      averageRating: row.novelAvgRating.toFixed(2),
    },
  }));

  return {
    id: header.id,
    userId: header.userId,
    username: header.username,
    title: header.title,
    description: header.description,
    isPublic: header.isPublic,
    itemCount: items.length,
    createdAt: header.createdAt.toISOString(),
    items,
  };
}

export async function createList(
  userId: number,
  username: string,
  input: CreateListInput
): Promise<ListSummaryDTO> {
  const [created] = await db
    .insert(lists)
    .values({
      userId,
      title: input.title,
      description: input.description ?? null,
      isPublic: input.isPublic,
    })
    .returning();

  if (!created) {
    throw new ListError("Failed to create list", 500);
  }

  return {
    id: created.id,
    userId: created.userId,
    username,
    title: created.title,
    description: created.description,
    isPublic: created.isPublic,
    itemCount: 0,
    createdAt: created.createdAt.toISOString(),
  };
}

export async function updateList(
  userId: number,
  listId: number,
  input: UpdateListInput
): Promise<ListSummaryDTO> {
  const [existing] = await db
    .select({
      id: lists.id,
      userId: lists.userId,
      username: users.username,
    })
    .from(lists)
    .innerJoin(users, eq(lists.userId, users.id))
    .where(eq(lists.id, listId))
    .limit(1);

  if (!existing) {
    throw new ListError("List not found", 404);
  }
  if (existing.userId !== userId) {
    throw new ListError("Not authorized to edit this list", 403);
  }

  const [updated] = await db
    .update(lists)
    .set({
      ...(input.title !== undefined ? { title: input.title } : {}),
      ...(input.description !== undefined
        ? { description: input.description }
        : {}),
      ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
    })
    .where(eq(lists.id, listId))
    .returning();

  if (!updated) {
    throw new ListError("Failed to update list", 500);
  }

  const [stats] = await db
    .select({ itemCount: count(listItems.novelId) })
    .from(listItems)
    .where(eq(listItems.listId, listId));

  return {
    id: updated.id,
    userId: updated.userId,
    username: existing.username,
    title: updated.title,
    description: updated.description,
    isPublic: updated.isPublic,
    itemCount: stats?.itemCount ?? 0,
    createdAt: updated.createdAt.toISOString(),
  };
}

export async function deleteList(
  userId: number,
  listId: number
): Promise<void> {
  const [existing] = await db
    .select({ id: lists.id, userId: lists.userId })
    .from(lists)
    .where(eq(lists.id, listId))
    .limit(1);

  if (!existing) {
    throw new ListError("List not found", 404);
  }
  if (existing.userId !== userId) {
    throw new ListError("Not authorized to delete this list", 403);
  }

  await db.delete(lists).where(eq(lists.id, listId));
}

export async function addOrUpdateListItem(
  userId: number,
  listId: number,
  input: AddListItemInput
): Promise<void> {
  const [existingList] = await db
    .select({ id: lists.id, userId: lists.userId })
    .from(lists)
    .where(eq(lists.id, listId))
    .limit(1);

  if (!existingList) {
    throw new ListError("List not found", 404);
  }
  if (existingList.userId !== userId) {
    throw new ListError("Not authorized to modify this list", 403);
  }

  const [novelExists] = await db
    .select({ id: novels.id })
    .from(novels)
    .where(eq(novels.id, input.novelId))
    .limit(1);

  if (!novelExists) {
    throw new ListError("Novel not found", 404);
  }

  await db
    .insert(listItems)
    .values({
      listId,
      novelId: input.novelId,
      note: input.note ?? null,
    })
    .onConflictDoUpdate({
      target: [listItems.listId, listItems.novelId],
      set: {
        note: input.note ?? null,
      },
    });
}

export async function removeListItem(
  userId: number,
  listId: number,
  novelId: number
): Promise<void> {
  const [existingList] = await db
    .select({ id: lists.id, userId: lists.userId })
    .from(lists)
    .where(eq(lists.id, listId))
    .limit(1);

  if (!existingList) {
    throw new ListError("List not found", 404);
  }
  if (existingList.userId !== userId) {
    throw new ListError("Not authorized to modify this list", 403);
  }

  const deleted = await db
    .delete(listItems)
    .where(and(eq(listItems.listId, listId), eq(listItems.novelId, novelId)))
    .returning({ novelId: listItems.novelId });

  if (deleted.length === 0) {
    throw new ListError("Novel is not in this list", 404);
  }
}