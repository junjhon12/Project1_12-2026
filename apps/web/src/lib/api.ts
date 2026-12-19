import { z } from "zod";
import {
  AuthResponseSchema,
  NovelSummarySchema,
  PaginatedNovelsResponseSchema,
  ReviewSchema,
  TagSchema,
  TrackerEntrySchema,
  TrackerLibraryItemSchema,
  type AuthResponse,
  type LoginInput,
  type NovelSearchQuery,
  type NovelSummary,
  type PaginatedNovelsResponse,
  type ReadingStatus,
  type RegisterInput,
  type ReviewDTO,
  type TagDTO,
  type TrackerEntryDTO,
  type TrackerLibraryItemDTO,
  type UpsertReviewInput,
  type UpsertTrackerInput,
} from "@project1/shared";
import { buildSearchParams } from "@/features/discovery/filterUrl";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const TagListSchema = z.array(TagSchema);
const TrackerLibrarySchema = z.array(TrackerLibraryItemSchema);
const ReviewListSchema = z.array(ReviewSchema);
const ApiErrorSchema = z.object({ error: z.string() });

async function readErrorMessage(
  res: Response,
  fallback: string
): Promise<string> {
  try {
    const raw: unknown = await res.json();
    const parsed = ApiErrorSchema.safeParse(raw);
    return parsed.success ? parsed.data.error : fallback;
  } catch {
    return fallback;
  }
}

// --- Discovery ---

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

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch novels (${res.status})`);
  }
  const data: unknown = await res.json();
  return PaginatedNovelsResponseSchema.parse(data);
}

// --- Auth ---

export async function fetchCurrentUser(): Promise<AuthResponse | null> {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) {
    throw new Error(`Failed to verify session (${res.status})`);
  }
  const data: unknown = await res.json();
  return AuthResponseSchema.parse(data);
}

export async function registerUser(input: RegisterInput): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Registration failed"));
  }
  const data: unknown = await res.json();
  return AuthResponseSchema.parse(data);
}

export async function loginUser(input: LoginInput): Promise<AuthResponse> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Invalid email or password"));
  }
  const data: unknown = await res.json();
  return AuthResponseSchema.parse(data);
}

export async function logoutUser(): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(`Logout failed (${res.status})`);
  }
}

// --- Reading Tracker ---

export async function fetchTrackerLibrary(
  status?: ReadingStatus
): Promise<TrackerLibraryItemDTO[]> {
  const query = status ? `?status=${encodeURIComponent(status)}` : "";
  const res = await fetch(`${API_BASE_URL}/api/tracker${query}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to load library"));
  }
  const data: unknown = await res.json();
  return TrackerLibrarySchema.parse(data);
}

export async function upsertTrackerEntry(
  novelId: number,
  input: UpsertTrackerInput
): Promise<TrackerEntryDTO> {
  const res = await fetch(`${API_BASE_URL}/api/tracker/${novelId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to save progress"));
  }
  const data: unknown = await res.json();
  return TrackerEntrySchema.parse(data);
}

export async function incrementTrackerChapter(
  novelId: number
): Promise<TrackerEntryDTO> {
  const res = await fetch(`${API_BASE_URL}/api/tracker/${novelId}/increment`, {
    method: "POST",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to increment chapter"));
  }
  const data: unknown = await res.json();
  return TrackerEntrySchema.parse(data);
}

export async function deleteTrackerEntry(novelId: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/tracker/${novelId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to remove entry"));
  }
}

// --- Novel Details & Reviews ---

export async function fetchNovelBySlug(
  slug: string
): Promise<NovelSummary | null> {
  const res = await fetch(
    `${API_BASE_URL}/api/novels/${encodeURIComponent(slug)}`,
    { cache: "no-store" }
  );

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to fetch novel (${res.status})`);
  }

  const data: unknown = await res.json();
  return NovelSummarySchema.parse(data);
}

export async function fetchReviewsForNovel(
  novelId: number
): Promise<ReviewDTO[]> {
  const res = await fetch(`${API_BASE_URL}/api/reviews/novel/${novelId}`, {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch reviews (${res.status})`);
  }

  const data: unknown = await res.json();
  return ReviewListSchema.parse(data);
}

export async function upsertReview(
  novelId: number,
  input: UpsertReviewInput
): Promise<ReviewDTO> {
  const res = await fetch(`${API_BASE_URL}/api/reviews/novel/${novelId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to save review"));
  }

  const data: unknown = await res.json();
  return ReviewSchema.parse(data);
}

export async function deleteReview(novelId: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/reviews/novel/${novelId}`, {
    method: "DELETE",
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to delete review"));
  }
}