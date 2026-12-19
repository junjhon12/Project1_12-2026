## Auth (`/api/auth`)
- `POST /api/auth/register` — Creates user, sets `wnt_session` httpOnly cookie, returns `AuthResponse`.
- `POST /api/auth/login` — Authenticates credentials, sets `wnt_session` cookie, returns `AuthResponse`.
- `POST /api/auth/logout` — Clears `wnt_session` cookie.
- `GET /api/auth/me` — Requires auth; returns current `AuthResponse`.

## Reading Tracker (`/api/tracker`, requires auth)
- `GET /api/tracker?status=<optional>` — Returns `TrackerLibraryItemDTO[]` joined with novel metadata.
- `PUT /api/tracker/:novelId` — Upserts `{ status, currentChapter, score }` for the current user.
- `POST /api/tracker/:novelId/increment` — Atomically increments `currentChapter` by 1 (creates entry at ch. 1 if absent).
- `DELETE /api/tracker/:novelId` — Removes a novel from the current user's tracker.

- `GET /api/novels/:slug` — Returns a single `NovelSummary` with hydrated tags (404 if missing).

## Reviews (`/api/reviews`)
- `GET /api/reviews/novel/:novelId` — Public; returns `ReviewDTO[]` newest first.
- `PUT /api/reviews/novel/:novelId` — Requires auth; upserts `{ rating, body }` and recalculates novel `avgRating` and `ratingCount`.
- `DELETE /api/reviews/novel/:novelId` — Requires auth; deletes the current user's review and recalculates novel rating stats.

## Reading Lists (`/api/lists`)
- `GET /api/lists` — Public; returns public `ListSummaryDTO[]` newest first with `itemCount`.
- `GET /api/lists/me` — Requires auth; returns all lists owned by the current user.
- `GET /api/lists/:listId` — Returns `ListDetailDTO` with hydrated novels (public, or owner-only if private).
- `POST /api/lists` — Requires auth; creates a new reading list.
- `PATCH /api/lists/:listId` — Requires auth & ownership; updates title, description, or visibility.
- `DELETE /api/lists/:listId` — Requires auth & ownership; deletes a list.
- `POST /api/lists/:listId/items` — Requires auth & ownership; adds/updates `{ novelId, note }` in a list.
- `DELETE /api/lists/:listId/items/:novelId` — Requires auth & ownership; removes a novel from a list.

## User Profiles (`/api/users`)
- `GET /api/users/:username` — Public; returns `PublicUserProfileDTO` with reading stats, reviews, and public lists (404 if missing).

- `POST /api/novels` — Requires auth; validates `CreateNovelInputSchema`, creates a novel + `novel_tags` inside a transaction, and returns the created `NovelSummary` (`409` on duplicate slug).