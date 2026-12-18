import { and, avg, count, desc, eq } from "drizzle-orm";
import type { ReviewDTO, UpsertReviewInput } from "@project1/shared";
import { db } from "../../db/client";
import { novels, reviews, users } from "../../db/schema";

export class ReviewError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.name = "ReviewError";
    this.statusCode = statusCode;
  }
}

async function recalculateNovelRating(
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  novelId: number
): Promise<void> {
  const [stats] = await tx
    .select({
      total: count(reviews.id),
      average: avg(reviews.rating),
    })
    .from(reviews)
    .where(eq(reviews.novelId, novelId));

  const ratingCount = stats?.total ?? 0;
  const avgRating =
    stats?.average !== null && stats?.average !== undefined
      ? Number(stats.average)
      : 0;

  await tx
    .update(novels)
    .set({
      ratingCount,
      avgRating,
    })
    .where(eq(novels.id, novelId));
}

export async function listReviewsForNovel(
  novelId: number
): Promise<ReviewDTO[]> {
  const rows = await db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      username: users.username,
      novelId: reviews.novelId,
      rating: reviews.rating,
      body: reviews.body,
      createdAt: reviews.createdAt,
    })
    .from(reviews)
    .innerJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.novelId, novelId))
    .orderBy(desc(reviews.createdAt));

  return rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    username: row.username,
    novelId: row.novelId,
    rating: row.rating,
    body: row.body,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function upsertReview(
  userId: number,
  username: string,
  novelId: number,
  input: UpsertReviewInput
): Promise<ReviewDTO> {
  return db.transaction(async (tx) => {
    const [novelExists] = await tx
      .select({ id: novels.id })
      .from(novels)
      .where(eq(novels.id, novelId))
      .limit(1);

    if (!novelExists) {
      throw new ReviewError("Novel not found", 404);
    }

    const [saved] = await tx
      .insert(reviews)
      .values({
        userId,
        novelId,
        rating: input.rating,
        body: input.body,
      })
      .onConflictDoUpdate({
        target: [reviews.userId, reviews.novelId],
        set: {
          rating: input.rating,
          body: input.body,
        },
      })
      .returning();

    if (!saved) {
      throw new ReviewError("Failed to save review", 500);
    }

    await recalculateNovelRating(tx, novelId);

    return {
      id: saved.id,
      userId: saved.userId,
      username,
      novelId: saved.novelId,
      rating: saved.rating,
      body: saved.body,
      createdAt: saved.createdAt.toISOString(),
    };
  });
}

export async function deleteReview(
  userId: number,
  novelId: number
): Promise<boolean> {
  return db.transaction(async (tx) => {
    const deleted = await tx
      .delete(reviews)
      .where(and(eq(reviews.userId, userId), eq(reviews.novelId, novelId)))
      .returning({ id: reviews.id });

    if (deleted.length === 0) {
      return false;
    }

    await recalculateNovelRating(tx, novelId);
    return true;
  });
}