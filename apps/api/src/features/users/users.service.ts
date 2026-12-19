import { and, count, desc, eq, sum } from "drizzle-orm";
import type { PublicUserProfileDTO } from "@project1/shared";
import { db } from "../../db/client";
import {
  listItems,
  lists,
  novels,
  readingEntries,
  reviews,
  users,
} from "../../db/schema";

export async function getPublicUserProfile(
  username: string
): Promise<PublicUserProfileDTO | null> {
  const [userRow] = await db
    .select({
      id: users.id,
      username: users.username,
      role: users.role,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!userRow) {
    return null;
  }

  const [statusCounts, chapterSum, reviewRows, listRows] = await Promise.all([
    db
      .select({
        status: readingEntries.status,
        total: count(),
      })
      .from(readingEntries)
      .where(eq(readingEntries.userId, userRow.id))
      .groupBy(readingEntries.status),
    db
      .select({
        totalChapters: sum(readingEntries.currentChapter),
      })
      .from(readingEntries)
      .where(eq(readingEntries.userId, userRow.id)),
    db
      .select({
        id: reviews.id,
        rating: reviews.rating,
        body: reviews.body,
        createdAt: reviews.createdAt,
        novelId: novels.id,
        novelSlug: novels.slug,
        novelTitle: novels.title,
      })
      .from(reviews)
      .innerJoin(novels, eq(reviews.novelId, novels.id))
      .where(eq(reviews.userId, userRow.id))
      .orderBy(desc(reviews.createdAt)),
    db
      .select({
        id: lists.id,
        userId: lists.userId,
        title: lists.title,
        description: lists.description,
        isPublic: lists.isPublic,
        createdAt: lists.createdAt,
        itemCount: count(listItems.novelId),
      })
      .from(lists)
      .leftJoin(listItems, eq(lists.id, listItems.listId))
      .where(and(eq(lists.userId, userRow.id), eq(lists.isPublic, true)))
      .groupBy(lists.id)
      .orderBy(desc(lists.createdAt)),
  ]);

  const countsMap = new Map(statusCounts.map((r) => [r.status, r.total]));
  const reading = countsMap.get("reading") ?? 0;
  const completed = countsMap.get("completed") ?? 0;
  const planToRead = countsMap.get("plan_to_read") ?? 0;
  const onHold = countsMap.get("on_hold") ?? 0;
  const dropped = countsMap.get("dropped") ?? 0;
  const totalTracked = reading + completed + planToRead + onHold + dropped;
  const rawChapters = chapterSum[0]?.totalChapters;
  const chaptersRead =
    rawChapters !== null && rawChapters !== undefined
      ? Number(rawChapters)
      : 0;

  return {
    user: {
      id: userRow.id,
      username: userRow.username,
      role: userRow.role,
      createdAt: userRow.createdAt.toISOString(),
    },
    stats: {
      totalTracked,
      reading,
      completed,
      planToRead,
      onHold,
      dropped,
      chaptersRead: Number.isFinite(chaptersRead) ? chaptersRead : 0,
    },
    reviews: reviewRows.map((row) => ({
      id: row.id,
      rating: row.rating,
      body: row.body,
      createdAt: row.createdAt.toISOString(),
      novel: {
        id: row.novelId,
        slug: row.novelSlug,
        title: row.novelTitle,
      },
    })),
    publicLists: listRows.map((row) => ({
      id: row.id,
      userId: row.userId,
      username: userRow.username,
      title: row.title,
      description: row.description,
      isPublic: row.isPublic,
      itemCount: row.itemCount,
      createdAt: row.createdAt.toISOString(),
    })),
  };
}