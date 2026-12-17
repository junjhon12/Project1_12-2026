import { z } from "zod";
import {
  PaginatedNovelsResponseSchema,
  TagSchema,
  type NovelSearchQuery,
  type PaginatedNovelsResponse,
  type TagDTO,
} from "@project1/shared";
import { buildSearchParams } from "@/features/discovery/filterUrl";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const TagListSchema = z.array(TagSchema);

export async function fetchAllTags(): Promise<TagDTO[]> {
  const res = await fetch(`${API_BASE_URL}/api/novels/tags`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch tags (${res.status})`);
  }

  const data: unknown = await res.json();
  return TagListSchema.parse(data);
}

export async function fetchNovels(
  filters: NovelSearchQuery
): Promise<PaginatedNovelsResponse> {
  const params = buildSearchParams(filters);
  const queryString = params.toString();
  const url = queryString
    ? `${API_BASE_URL}/api/novels?${queryString}`
    : `${API_BASE_URL}/api/novels`;

  const res = await fetch(url, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch novels (${res.status})`);
  }

  const data: unknown = await res.json();
  return PaginatedNovelsResponseSchema.parse(data);
}