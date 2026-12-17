import { and, desc, eq, sql } from "drizzle-orm";
import type {
  ReadingStatus,
  TrackerEntryDTO,
  TrackerLibraryItemDTO,
  UpsertTrackerInput,
} from "@project1/shared";
import { db } from "../../db/client";
import { novels, readingEntries } from "../../db/schema";

export class TrackerError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "TrackerError";
    this.statusCode = statusCode;
  }
}

export async function listUserTrackerEntries(
  userId: number,
  statusFilter?: ReadingStatus
): Promise<TrackerLibraryItemDTO[]> {
  const whereClause = statusFilter
    ? and(
        eq(readingEntries.userId, userId),
        eq(readingEntries.status, statusFilter)
      )
    : eq(readingEntries.userId, userId);

  const rows = await db
    .select({
      userId: readingEntries.userId,
      novelId: readingEntries.novelId,
      status: readingEntries.status,
      currentChapter: readingEntries.currentChapter,
      score: readingEntries.score,
      updatedAt: readingEntries.updatedAt,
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
    .from(readingEntries)
    .innerJoin(novels, eq(readingEntries.novelId, novels.id))
    .where(whereClause)
    .orderBy(desc(readingEntries.updatedAt));

  return rows.map((row) => ({
    userId: row.userId,
    novelId: row.novelId,
    status: row.status,
    currentChapter: row.currentChapter,
    score: row.score,
    updatedAt: row.updatedAt.toISOString(),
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
}

export async function upsertTrackerEntry(
  userId: number,
  novelId: number,
  input: UpsertTrackerInput
): Promise<TrackerEntryDTO> {
  const [novelExists] = await db
    .select({ id: novels.id })
    .from(novels)
    .where(eq(novels.id, novelId))
    .limit(1);

  if (!novelExists) {
    throw new TrackerError("Novel not found", 404);
  }

  const now = new Date();
  const normalizedScore = input.score === undefined ? null : input.score;

  const [saved] = await db
    .insert(readingEntries)
    .values({
      userId,
      novelId,
      status: input.status,
      currentChapter: input.currentChapter,
      score: normalizedScore,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [readingEntries.userId, readingEntries.novelId],
      set: {
        status: input.status,
        currentChapter: input.currentChapter,
        score: normalizedScore,
        updatedAt: now,
      },
    })
    .returning();

  if (!saved) {
    throw new TrackerError("Failed to save reading entry", 500);
  }

  return {
    userId: saved.userId,
    novelId: saved.novelId,
    status: saved.status,
    currentChapter: saved.currentChapter,
    score: saved.score,
    updatedAt: saved.updatedAt.toISOString(),
  };
}

export async function incrementTrackerChapter(
  userId: number,
  novelId: number
): Promise<TrackerEntryDTO> {
  const [novelExists] = await db
    .select({ id: novels.id })
    .from(novels)
    .where(eq(novels.id, novelId))
    .limit(1);

  if (!novelExists) {
    throw new TrackerError("Novel not found", 404);
  }

  const now = new Date();

  const [saved] = await db
    .insert(readingEntries)
    .values({
      userId,
      novelId,
      status: "reading",
      currentChapter: 1,
      score: null,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: [readingEntries.userId, readingEntries.novelId],
      set: {
        status: "reading",
        currentChapter: sql`${readingEntries.currentChapter} + 1`,
        updatedAt: now,
      },
    })
    .returning();

  if (!saved) {
    throw new TrackerError("Failed to increment chapter", 500);
  }

  return {
    userId: saved.userId,
    novelId: saved.novelId,
    status: saved.status,
    currentChapter: saved.currentChapter,
    score: saved.score,
    updatedAt: saved.updatedAt.toISOString(),
  };
}

export async function deleteTrackerEntry(
  userId: number,
  novelId: number
): Promise<boolean> {
  const deleted = await db
    .delete(readingEntries)
    .where(
      and(
        eq(readingEntries.userId, userId),
        eq(readingEntries.novelId, novelId)
      )
    )
    .returning({ novelId: readingEntries.novelId });

  return deleted.length > 0;
}