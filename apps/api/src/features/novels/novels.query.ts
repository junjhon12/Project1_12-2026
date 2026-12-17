import {
  and,
  asc,
  desc,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  notExists,
  or,
  type SQL,
} from "drizzle-orm";
import type { NovelSearchQuery, NovelSort } from "@project1/shared";
import { db } from "../../db/client";
import { novelTags, novels, tags } from "../../db/schema";

export function buildNovelWhereClause(
  filters: NovelSearchQuery
): SQL | undefined {
  const conditions: SQL[] = [];

  if (filters.q && filters.q.length > 0) {
    const pattern = `%${filters.q}%`;
    const searchMatch = or(
      ilike(novels.title, pattern),
      ilike(novels.authorName, pattern),
      ilike(novels.synopsis, pattern)
    );
    if (searchMatch) {
      conditions.push(searchMatch);
    }
  }

  if (filters.status) {
    conditions.push(eq(novels.status, filters.status));
  }

  if (filters.minChapters !== undefined) {
    conditions.push(gte(novels.chapterCount, filters.minChapters));
  }

  for (const tagSlug of filters.includeTags) {
    const hasTag = exists(
      db
        .select({ novelId: novelTags.novelId })
        .from(novelTags)
        .innerJoin(tags, eq(novelTags.tagId, tags.id))
        .where(
          and(eq(novelTags.novelId, novels.id), eq(tags.slug, tagSlug))
        )
    );
    conditions.push(hasTag);
  }

  if (filters.excludeTags.length > 0) {
    const hasExcludedTag = notExists(
      db
        .select({ novelId: novelTags.novelId })
        .from(novelTags)
        .innerJoin(tags, eq(novelTags.tagId, tags.id))
        .where(
          and(
            eq(novelTags.novelId, novels.id),
            inArray(tags.slug, filters.excludeTags)
          )
        )
    );
    conditions.push(hasExcludedTag);
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export function buildNovelOrderBy(sort: NovelSort): SQL[] {
  switch (sort) {
    case "chapters":
      return [desc(novels.chapterCount), desc(novels.avgRating)];
    case "recent":
      return [desc(novels.lastChapterAt)];
    case "title":
      return [asc(novels.title)];
    case "rating":
    default:
      return [desc(novels.avgRating), desc(novels.ratingCount)];
  }
}