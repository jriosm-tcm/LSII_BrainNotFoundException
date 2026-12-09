# Security and review status — 9 December 2026

This document describes the current implementation on branch `Alexis`; it supersedes the older Basic-auth and custom-router notes.

## Current safeguards

- Spring Security uses **session cookies** (HttpOnly, SameSite=Lax) and CSRF tokens, not credentials stored in browser localStorage/sessionStorage. Routes can be reloaded while the server session remains valid.
- Public video and comment endpoints translate stored owner emails to public handles. The `/profile/me` endpoint exposes the email to the authenticated owner, but `/profile/{handle}` returns a public handle instead of the login email.
- Usernames can be edited. The backend enforces uniqueness and permits alphanumeric characters/underscores (3–30).
- Frontend uses React Router for distinct pages. React URL search no longer appends a history entry for every keystroke.
- Owner-only routes and APIs protect upload, video metadata, avatar and creator analytics.
- Uploads enforce MP4 header and size limits and keep persistent file storage separate from PostgreSQL; thumbnails require WebP and a size limit.
- Comment likes use a parent-comment lock during toggle. Bulk count lookup avoids fetching a count individually for every comment.
- Signed-in users can retrieve their **own** liked-comment IDs with a query scoped to the current video's comments, so Like/Unlike state is restored after page reload.
- The UI only offers Reply on top-level comments; the backend independently rejects nested replies.
- View tracking has a two-minute, per-video/IP in-memory cooldown; it is not distributed anti-fraud detection.
- The 9 December Docker, coverage and E2E validation passed on commit 6ed1a124b060d45db4110d5e73e8c5a5f5902bd4 ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893676)). **Verify new commits separately.** See [TESTING.md](TESTING.md).

## Risks and tasks not yet closed

1. **Previously committed database credential:** a historical version of the Production run configuration dated 1 December contains a database password. The current shared IntelliJ configurations do not store credentials or personal paths. Rotate the affected password wherever used and assess history exposure with the team. Do not copy the password into issues or documentation. No history rewrite or credential rotation has been performed.
2. **Local H2 file:** `data/protube.mv.db` was removed from the tracked tree on `Alexis` and remains ignored, along with local environment files and `store/`. CI rejects accidentally tracked local data. The old database remains in Git history. Before pulling the removal commit on a machine that needs the H2 file, stop its application and back up the file outside the repository. Pull normally and restore the backup to the ignored path if needed. PostgreSQL volumes are not affected.
3. **Username changes and old profile links:** links formed from previous usernames may stop resolving. Prefer stable immutable creator identifiers or an explicit redirect/history design.
4. **Legacy videoGrabber content:** CI verified metadata import and media serving from an external store on 9 December. Place the actual sample files in `./store` (or provide the course store variable) and verify them on the delivery machine.
5. **Architecture and scaling:** comment/stats business logic still lives partly in controllers; public catalog creator translation performs lookups; view deduplication does not survive restart.
6. **UI and accessibility:** conduct real mobile and keyboard navigation checks and inspect browser errors, rather than relying solely on unit coverage.
7. **Approval and AI traceability:** confirm every required PR approval/Copilot review, the shared AI configuration approval and prompt/task references as required by the course.

## Regression checklist

- Run `npm ci && npm run build && npm run lint && npm test -- --ci --runInBand` from `frontend/`.
- Run `mvn -B -Pdev clean verify` from `backend/`.
- Check GitHub Actions **unit-and-coverage** and **e2e** on the newest `Alexis` commit.
- Run a fresh end-to-end Docker validation only with disposable volumes. Never use `docker compose down -v` against a real instance containing user data.

A green CI run validates the scenarios tested, not the absence of all security issues.

## Credential rotation and local IDE configuration

- Configure credentials through environment variables in the local OS/IDE, not shared `.run` files. For direct development runs configure `ENV_PROTUBE_STORE_DIR` to the local store directory and the optional OAuth variables to non-secret placeholders if OAuth is not used. Use the project Java 21 SDK.
- If an existing PostgreSQL volume uses the exposed password, back up PostgreSQL first. Use an authenticated administrator session and PostgreSQL's interactive `\\password` command for the affected role, then update the private `.env` and recreate the backend. Changing `ENV_PROTUBE_DB_PASS` alone does not change an initialized PostgreSQL role. Coordinate changes to other installations and do not delete volumes.
- Review history remediation with the repository owners. Removing a tracked file now does not erase historical copies, clones or forks. No force-push has been authorized.
