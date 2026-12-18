import { asc, count, eq, inArray } from "drizzle-orm";
import type {
  NovelSearchQuery,
  NovelSummary,
  PaginatedNovelsResponse,
  TagDTO,
} from "@project1/shared";
import { db } from "../../db/client";
import { novelTags, novels, tags } from "../../db/schema";
import { buildNovelOrderBy, buildNovelWhereClause } from "./novels.query";

export async function listAllTags(): Promise<TagDTO[]> {
  return db
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      category: tags.category,
    })
    .from(tags)
    .orderBy(asc(tags.category), asc(tags.name));
}

export async function searchNovels(
  filters: NovelSearchQuery
): Promise<PaginatedNovelsResponse> {
  const whereClause = buildNovelWhereClause(filters);
  const orderBy = buildNovelOrderBy(filters.sort);
  const offset = (filters.page - 1) * filters.limit;

  const [countResult, novelRows] = await Promise.all([
    db.select({ total: count() }).from(novels).where(whereClause),
    db
      .select()
      .from(novels)
      .where(whereClause)
      .orderBy(...orderBy)
      .limit(filters.limit)
      .offset(offset),
  ]);

  const total = countResult[0]?.total ?? 0;
  const novelIds = novelRows.map((n) => n.id);

  const tagsByNovelId = new Map<number, TagDTO[]>();

  if (novelIds.length > 0) {
    const tagRows = await db
      .select({
        novelId: novelTags.novelId,
        id: tags.id,
        name: tags.name,
        slug: tags.slug,
        category: tags.category,
      })
      .from(novelTags)
      .innerJoin(tags, eq(novelTags.tagId, tags.id))
      .where(inArray(novelTags.novelId, novelIds))
      .orderBy(asc(tags.category), asc(tags.name));

    for (const row of tagRows) {
      const existing = tagsByNovelId.get(row.novelId) ?? [];
      existing.push({
        id: row.id,
        name: row.name,
        slug: row.slug,
        category: row.category,
      });
      tagsByNovelId.set(row.novelId, existing);
    }
  }

  const items: NovelSummary[] = novelRows.map((novel) => ({
    id: novel.id,
    slug: novel.slug,
    title: novel.title,
    authorName: novel.authorName,
    synopsis: novel.synopsis,
    status: novel.status,
    chapterCount: novel.chapterCount,
    sourcePlatform: novel.sourcePlatform,
    sourceUrl: novel.sourceUrl,
    coverUrl: novel.coverUrl,
    averageRating: novel.avgRating.toFixed(2),
    ratingCount: novel.ratingCount,
    lastChapterAt: novel.lastChapterAt.toISOString(),
    tags: tagsByNovelId.get(novel.id) ?? [],
  }));

  return {
    items,
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getNovelBySlug(
  slug: string
): Promise<NovelSummary | null> {
  const [novel] = await db
    .select()
    .from(novels)
    .where(eq(novels.slug, slug))
    .limit(1);

  if (!novel) {
    return null;
  }

  const tagRows = await db
    .select({
      id: tags.id,
      name: tags.name,
      slug: tags.slug,
      category: tags.category,
    })
    .from(novelTags)
    .innerJoin(tags, eq(novelTags.tagId, tags.id))
    .where(eq(novelTags.novelId, novel.id))
    .orderBy(asc(tags.category), asc(tags.name));

  return {
    id: novel.id,
    slug: novel.slug,
    title: novel.title,
    authorName: novel.authorName,
    synopsis: novel.synopsis,
    status: novel.status,
    chapterCount: novel.chapterCount,
    sourcePlatform: novel.sourcePlatform,
    sourceUrl: novel.sourceUrl,
    coverUrl: novel.coverUrl,
    averageRating: novel.avgRating.toFixed(2),
    ratingCount: novel.ratingCount,
    lastChapterAt: novel.lastChapterAt.toISOString(),
    tags: tagRows,
  };
}