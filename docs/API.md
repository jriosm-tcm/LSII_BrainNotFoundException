# ProTube REST API — 9 December 2026 code review

Base URL: `http://localhost:8080/api`. The user-facing app communicates with the backend using an **HttpOnly session cookie** (`PROTUBESESSION`) and a Spring Security CSRF token for state-changing requests. No HTTP Basic password storage is needed.

## Authentication and profiles

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/auth/csrf` | Public | Obtain CSRF token and cookie |
| POST | `/auth/register` | Public, CSRF | Register email/password/unique username |
| POST | `/auth/login` | Public, CSRF | Start session; form fields email/password |
| POST | `/auth/logout` | CSRF | Invalidate any existing session (Spring Security logout filter; no separate login requirement) |
| GET | `/auth/me` | Signed in | Restore session and public creator name |
| GET | `/profile/me` | Signed in | Own profile, including own email |
| PUT | `/profile/me` | Signed in, CSRF | Update username and biography |
| POST | `/profile/me/avatar` | Signed in, CSRF | Upload validated avatar image |
| GET | `/profile/{handle}` | Public | View public name, bio, avatar; **never the login email** |
| GET | `/profile/avatar/{name}` | Public | Fetch avatar media |

**Public identity:** the backend maps internally stored email owners to username/creator handles in its public video and comment API responses. The public profile response currently uses a `Profile` record with a field named `email`, but that field contains the **public handle**, not the user's real email. Do not rely on that confusing field name in new integrations.

## Videos and metadata

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/videos` | Public | Catalog |
| GET | `/videos/search?q=` | Public | Search title, description, category, tags |
| GET | `/videos/mine` | Signed in | Videos owned by current account |
| POST | `/videos/upload` | Signed in, CSRF | Upload MP4 (max 100 MB), title, description, optional tags/category |
| PUT | `/videos/{id}/metadata` | Owner, CSRF | Edit title, description, tags, category |
| POST | `/videos/{id}/thumbnail` | Owner, CSRF | Replace WebP thumbnail (max 2 MB) |
| GET | `/videos/{id}/stats` | Public | Video views/comments |
| GET | `/videos/{id}/stats/studio` | Owner | 28-day view history and creator analytics |
| POST | `/videos/{id}/stats/view` | Public, CSRF | Count playback opening with cooldown |

Video upload uses multipart fields `file`, `title`, `description`, `tags` (comma-separated), `category`. Metadata PUT accepts `{"title":"Tutorial","description":"Example","tags":["java"],"category":"Education"}`. Tag limit: 10 tags, 30 characters each; category max 50 characters. Media files are served at `/media/{id}.mp4` and `/media/{id}.webp`.

## Comments, replies and likes

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/videos/{id}/comments` | Public | Comment list (public handles) |
| POST | `/videos/{id}/comments` | Signed in, CSRF | New comment |
| POST | `/videos/{id}/comments/{commentId}/replies` | Signed in, CSRF | Reply to a top-level comment only |
| GET | `/videos/{id}/comments/likes` | Public | Like counts for all comments in one request |
| GET | `/videos/{id}/comments/likes/mine` | Signed in | **Current user's liked comment IDs** for this video |
| GET | `/videos/{id}/comments/{commentId}/likes` | Public | Count on one comment |
| POST | `/videos/{id}/comments/{commentId}/likes` | Signed in, CSRF | Toggle like; return `likes` and `liked` |

## Video lists

| Method | Path | Access | Purpose |
|---|---|---|---|
| GET | `/library/{collection}` | Signed in | Get saved video IDs |
| POST | `/library/{collection}/{videoId}` | Signed in, CSRF | Toggle saved video |

Allowed collections are `liked` and `watch-later`. The lists persist in PostgreSQL and are scoped by the signed-in user. They are **not** arbitrary user-created playlists.

## Interactive API documentation (Swagger / OpenAPI)

After starting Docker Compose, open [Swagger UI](http://localhost:8080/swagger-ui.html).
Machine-readable specification: [OpenAPI JSON](http://localhost:8080/v3/api-docs).
The same origin is used for API requests. The document groups the 28 application operations by Authentication, Profiles, Videos, Statistics, Comments and Library, with response schemas, request bodies and security requirements.

### Try it out

1. Open a public GET such as GET /api/videos, select Try it out and Execute.
2. Before a write, execute GET /api/auth/csrf. Copy the returned token (not the headerName), click Authorize and enter it in csrfToken (X-CSRF-TOKEN).
3. For authenticated endpoints sign in through the same-origin web app, or execute POST /api/auth/login with form-encoded email and password using an existing test account. The browser manages PROTUBESESSION; do not copy it or disable HttpOnly.
4. After login/logout obtain a new CSRF token and replace the old authorization value. If a write receives 403, obtain a fresh token and verify owner permissions. A 401 means authentication is required or credentials are incorrect.
5. For upload/thumbnail/avatar select the file in the multipart request. Use a disposable account/database/video store for writes. Do not test mutations against valuable data.

The sessionCookie scheme is informational: Swagger UI cannot set a browser Cookie header manually. The csrfToken scheme attaches only the CSRF header; no Bearer token or HTTP Basic is required. Swagger authorization is not persisted across browser reloads. Authentication/authorization and CSRF enforcement are unchanged. The new MockMvc and Playwright checks validate the generated specification and actual UI through nginx; consult CI for results.

## Validation

- Local unit tests: `frontend/npm test -- --ci --runInBand`; `backend/mvn -Pdev clean verify` (run these from the respective folders).
- E2E: see [TESTING.md](TESTING.md), which requires a disposable Docker instance.
- OpenAPI/Swagger UI uses the existing springdoc 2.6.0 dependency and nginx proxy; spec/UI integration checks added.
- The backend stores files under `ENV_PROTUBE_STORE_DIR` (default `/data/videos` inside Compose); user data persists in PostgreSQL and Docker named volumes.

This document reflects the branch code, not a guarantee that every edge case has passed a manual security audit.

## Contract review — 10 December 2026

Compared all 28 documented operations with the seven application REST controllers, Spring Security login/logout filters, their return schemas and access checks. Logout requires CSRF and invalidates any existing session; no separate authentication requirement is configured. Catalog search matches title, description, tags and category, not creator handles. The catalog API returns arrays; browser pagination does not change the contract. Media routes are static resource handlers rather than additional Swagger REST operations. Upload format checks currently verify file signatures/size, not full decoding or malware scanning. Swagger JSON and UI checks passed in the last E2E run. This source-level comparison does not replace testing every operation and error response.
