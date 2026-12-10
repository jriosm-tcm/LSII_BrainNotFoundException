# Targeted high-impact engineering review — 9 December 2026

Scope: current Alexis revision 32f63b57816aef001fe7cb55815de42736c50121. Preserve public API shapes, database records and branch boundaries.

## Changes

- Creator handles resolved in batches (at most 500 distinct normalized addresses per query) for catalog and comment lists. Unknown owners map to Legacy creator, never private email. No cross-request cache of identities. Owner video lists query only matching owners rather than loading the full catalog.
- LibraryService now owns validation, persistence and transactions. Pessimistic row lock serializes saved-video toggles for a given video across transactions; different users' saved entries remain scoped by email. This intentionally trades some per-video concurrency for correctness. Test covers lookup ordering; real parallel PostgreSQL stress test remains to be done.
- Search hook ignores late results after cancellation and clears old results during a new query. Recommendation scoring moved into a pure tested helper. Existing behavior and Redux ownership retained.
- CI run 48291673266 failed during Docker build because Maven Central returned 429; unit/coverage passed. A Maven BuildKit cache mount and bounded CI build retry reduce cold dependency downloads. All failed builds still fail after retries; application tests are not retried or skipped.

## Branch comparison (before this change)

GitHub compare Alexis as base: main 1 ahead / 33 behind, no changed files relative to merge base returned by comparison; inspect the actual main-only commit before integration. Joan 17 ahead / 327 behind; changes include old video controller/service, compose.yaml, committed .env and sample media. Do not copy secrets or overwrite the tested current implementation. Marti 28 ahead / 329 behind; alternate adapter/port architecture and JWT auth overlap the current cookie-session implementation. A blind merge risks breaking auth and API contracts. Preserve contributors' history; review unique changes and agree on migration in a real task PR, not artificial commit redistribution.

## Remaining high-impact work

- Controllers for comments and analytics still contain business logic; search still scans available catalog metadata in Java. Consider measured pagination/indexes and DB-side search rather than disruptive rewrites.
- Coverage: measure new real reports, add behavior tests for untested paths toward 90%; do not change exclusions or lower gates to manufacture a score.
- SonarQube: evaluate locally or with a team-provided SonarCloud/SonarQube project and appropriate credentials; no configured external scanner or quality gate is claimed.
- Review exact latest CI and run actual concurrent requests against disposable PostgreSQL before declaring concurrency fully validated.
- Main and teammate branches untouched; no PR, force push or merge. Changes are post-deadline and may not count for course grading. Team approval of AI configuration/prompt and actual task association remain unverified.

## Follow-up — comments and analytics service extraction

- Previous full validation passed: 79 frontend, 73 backend and 2 E2E tests; frontend coverage 84.19% lines, 81.06% statements, 77.13% functions and 66.72% branches ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48296878058)).
- Extracted CommentService and VideoStatsService. Controllers retain endpoint mappings, HTTP statuses and JSON field names. Services own transaction boundaries, rules, aggregation and validation. Comment likes retain DB locking; public identity resolution stays batched.
- View cooldown now uses a bounded insertion-ordered cache, evicting the oldest record instead of clearing every active client. Time sources are injectable for deterministic UTC and expiry tests. This remains an in-memory, single-instance protection, not distributed analytics or unique-viewer measurement.
- Added regression tests for invalid comments, like removal and zero-like counts, view cooldown boundaries, independent clients/videos, UTC date gaps, missing videos and invalid identifiers. New CI pending; do not claim new coverage until measured. The 90% target remains a future objective, not a gate change.

## Frontend coverage follow-up

- The backend extraction passed full CI: 79 frontend, 84 backend and 2 Playwright tests ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48297791464)). Verified frontend line coverage remains 84.19% before this frontend work.
- Added 25 frontend behavior test cases: 5 Studio cases, 9 thumbnail generator cases, 4 saved-list cases, 7 upload cases. Unit tests simulate decoder/canvas output and API responses; they are not real browser codec tests.
- Fixed Studio request failures that previously displayed an empty list or indefinite loading. Added per-file coverage reporting; existing test collection scope and thresholds are unchanged.
- New CI must confirm these changes and actual coverage. No claim of 90% yet; no external quality platform configured. Team approval and task association remain pending.
