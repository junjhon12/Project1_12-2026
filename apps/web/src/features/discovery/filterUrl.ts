import type { NovelSearchQuery } from "@project1/shared";

export type TagFilterState = "neutral" | "include" | "exclude";

export function getTagFilterState(
  slug: string,
  includeTags: string[],
  excludeTags: string[]
): TagFilterState {
  if (includeTags.includes(slug)) return "include";
  if (excludeTags.includes(slug)) return "exclude";
  return "neutral";
}

export function cycleTagFilter(
  slug: string,
  includeTags: string[],
  excludeTags: string[]
): { includeTags: string[]; excludeTags: string[] } {
  const current = getTagFilterState(slug, includeTags, excludeTags);

  if (current === "neutral") {
    return {
      includeTags: [...includeTags, slug],
      excludeTags: excludeTags.filter((t) => t !== slug),
    };
  }

  if (current === "include") {
    return {
      includeTags: includeTags.filter((t) => t !== slug),
      excludeTags: [...excludeTags, slug],
    };
  }

  return {
    includeTags: includeTags.filter((t) => t !== slug),
    excludeTags: excludeTags.filter((t) => t !== slug),
  };
}

export function buildSearchParams(filters: NovelSearchQuery): URLSearchParams {
  const params = new URLSearchParams();

  if (filters.q && filters.q.length > 0) {
    params.set("q", filters.q);
  }
  if (filters.includeTags.length > 0) {
    params.set("includeTags", filters.includeTags.join(","));
  }
  if (filters.excludeTags.length > 0) {
    params.set("excludeTags", filters.excludeTags.join(","));
  }
  if (filters.status) {
    params.set("status", filters.status);
  }
  if (filters.minChapters !== undefined) {
    params.set("minChapters", String(filters.minChapters));
  }
  if (filters.sort !== "rating") {
    params.set("sort", filters.sort);
  }
  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  return params;
}