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