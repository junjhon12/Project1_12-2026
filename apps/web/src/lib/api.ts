import { z } from "zod";
import {
  AuthResponseSchema,
  ListDetailSchema,
  ListSummarySchema,
  NovelSummarySchema,
  PaginatedNovelsResponseSchema,
  PublicUserProfileSchema,
  ReviewSchema,
  TagSchema,
  TrackerEntrySchema,
  TrackerLibraryItemSchema,
  type AddListItemInput,
  type AuthResponse,
  type CreateListInput,
  type ListDetailDTO,
  type ListSummaryDTO,
  type LoginInput,
  type NovelSearchQuery,
  type NovelSummary,
  type PaginatedNovelsResponse,
  type PublicUserProfileDTO,
  type ReadingStatus,
  type RegisterInput,
  type ReviewDTO,
  type TagDTO,
  type TrackerEntryDTO,
  type TrackerLibraryItemDTO,
  type UpdateListInput,
  type UpsertReviewInput,
  type UpsertTrackerInput,
  type CreateNovelInput,
} from "@project1/shared";
import { buildSearchParams } from "@/features/discovery/filterUrl";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

const TagListSchema = z.array(TagSchema);
const TrackerLibrarySchema = z.array(TrackerLibraryItemSchema);
const ReviewListSchema = z.array(ReviewSchema);
const ListSummaryListSchema = z.array(ListSummarySchema);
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

// --- Reading Lists ---

export async function fetchPublicLists(): Promise<ListSummaryDTO[]> {
  const res = await fetch(`${API_BASE_URL}/api/lists`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch public lists (${res.status})`);
  }
  const data: unknown = await res.json();
  return ListSummaryListSchema.parse(data);
}

export async function fetchMyLists(): Promise<ListSummaryDTO[]> {
  const res = await fetch(`${API_BASE_URL}/api/lists/me`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to load your lists"));
  }
  const data: unknown = await res.json();
  return ListSummaryListSchema.parse(data);
}

export async function fetchListDetail(
  listId: number
): Promise<ListDetailDTO | null> {
  const res = await fetch(`${API_BASE_URL}/api/lists/${listId}`, {
    credentials: "include",
    cache: "no-store",
  });
  if (res.status === 404 || res.status === 403) return null;
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to load list"));
  }
  const data: unknown = await res.json();
  return ListDetailSchema.parse(data);
}

export async function createReadingList(
  input: CreateListInput
): Promise<ListSummaryDTO> {
  const res = await fetch(`${API_BASE_URL}/api/lists`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to create list"));
  }
  const data: unknown = await res.json();
  return ListSummarySchema.parse(data);
}

export async function updateReadingList(
  listId: number,
  input: UpdateListInput
): Promise<ListSummaryDTO> {
  const res = await fetch(`${API_BASE_URL}/api/lists/${listId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to update list"));
  }
  const data: unknown = await res.json();
  return ListSummarySchema.parse(data);
}

export async function deleteReadingList(listId: number): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/lists/${listId}`, {
    method: "DELETE",
    credentials: "include",
  });
  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to delete list"));
  }
}

export async function addNovelToList(
  listId: number,
  input: AddListItemInput
): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/lists/${listId}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });
  if (!res.ok) {
    throw new Error(
      await readErrorMessage(res, "Failed to add novel to list")
    );
  }
}

export async function removeNovelFromList(
  listId: number,
  novelId: number
): Promise<void> {
  const res = await fetch(
    `${API_BASE_URL}/api/lists/${listId}/items/${novelId}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );
  if (!res.ok) {
    throw new Error(
      await readErrorMessage(res, "Failed to remove novel from list")
    );
  }
}

// --- Public Profiles ---

export async function fetchUserProfile(
  username: string
): Promise<PublicUserProfileDTO | null> {
  const res = await fetch(
    `${API_BASE_URL}/api/users/${encodeURIComponent(username)}`,
    { cache: "no-store" }
  );

  if (res.status === 404) return null;
  if (!res.ok) {
    throw new Error(`Failed to fetch user profile (${res.status})`);
  }

  const data: unknown = await res.json();
  return PublicUserProfileSchema.parse(data);
}

export async function submitNovel(
  input: CreateNovelInput
): Promise<NovelSummary> {
  const res = await fetch(`${API_BASE_URL}/api/novels`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    throw new Error(await readErrorMessage(res, "Failed to submit novel"));
  }

  const data: unknown = await res.json();
  return NovelSummarySchema.parse(data);
}