# AGENTS.md — ProTube

Shared instructions for AI coding assistants in this university group project (LSII, TecnoCampus).

**Status:** Proposed revision, 9 December 2026. Team approval is not yet evidenced. Per NFR-06 and NFR-07, obtain team review and approval of the configuration and task prompt before using them for implementation. This file does not establish retroactive approval.

## Requirements and scope

- Read [README.md](README.md) (course rules), [REQUIREMENT.md](REQUIREMENT.md) (user stories and NFR-01–07), and the relevant documentation before editing.
- Prioritize MVP acceptance criteria, reproducible delivery, security and tests over optional features. Make small, reviewable changes and explain why they are necessary.
- Do not invent team members, sprint evidence, approvals, task IDs, test results or delivery status. The stated deadline was 8 December 2026 on main. Post-deadline work must not be presented as part of the assessed submission.

## Repository map

- backend/: Java 21, Spring Boot, Maven 3.9. Under src/main/java/com/tecnocampus/LS2/protube_back/, controller/ handles HTTP; services/ handles business logic; configuration/ handles security and MVC; users/, videos/, comments/, stats/ and library/ hold domain persistence. Keep new business logic out of controllers when practical.
- frontend/: React 19, TypeScript, Vite, React Router, Redux 5 and React-Redux 9. src/pages/, components/, layouts/, router/, api/, auth/, hooks/ and state/ separate responsibilities. Preserve typed API contracts.
- frontend/src/state/videoStore.ts: serializable shared search query and selected video. File objects and page-local forms stay in React state. AuthProvider checks the server session; credentials never belong in Redux or browser storage.
- tooling/videoGrabber/: Python tool for existing numbered MP4/WebP/JSON samples; do not download again or run destructive recreate against an active store.
- e2e/: Playwright browser tests; docs/: architecture, API, Docker, testing and security; prompts/: preserved task instructions.

## Runtime and data

- Docker Compose starts nginx/React, Spring Boot and PostgreSQL 16; browser origin http://localhost:8080, API /api/, media /media/. Backend connects to db:5432. Local DB loopback port 5433 is for development.
- Compose uses ENV_PROTUBE_DB_USER and ENV_PROTUBE_DB_PASS (both default to protube for isolated local evaluation). Override the weak default password for other deployments; never commit actual secrets. ENV_PROTUBE_STORE_DIR selects a host directory, default ${ENV_PROTUBE_STORE_DIR:-./store}; mounted at /data/videos. Do not hardcode a Windows user path. Explicit value videos selects the legacy named volume. See [Docker](docs/DOCKER.md).
- Spring dev uses file-backed H2 for development/tests only; prod uses PostgreSQL. Metadata, users, comments, likes and analytics persist in the DB. MP4/WebP and avatars live in the mounted store; numbered legacy JSON is imported when the MP4 exists and the metadata ID is new, without overwriting DB edits.
- Preserve HttpOnly SameSite=Lax session cookies, BCrypt, CSRF, ownership checks and validation. Public APIs must not reveal private login emails or credentials. Do not weaken authentication or coverage to make tests pass.
- Never commit actual secrets, private .env files, H2 files or store content. Never delete or recreate existing data volumes, run docker compose down -v on important data, or run E2E on a real dataset. Back up before migration; changing environment variables alone does not rotate existing DB passwords.

## Commands and validation

Use Java 21, Maven 3.9 and Node 22. From frontend/:
```sh
npm ci
npm run build
npm run lint
npm test -- --ci --runInBand
```
From backend/:
```sh
mvn -B -Pdev clean verify
```
Target a single backend test with mvn -Pdev test -Dtest=ClassName. JaCoCo report: backend/target/site/jacoco/; Jest: frontend/coverage/. Coverage must remain above 50%; retain the actual stricter configured thresholds.

Use [TESTING.md](docs/TESTING.md) to start a separate disposable Compose project with its own empty store and database before running Playwright. From e2e/, npm install and npx playwright install chromium; ffmpeg is required; set E2E_ALLOW_WRITE=1 only for that disposable stack, then npm test.

CI: .github/workflows/main.yml validates tracked-file hygiene, build, lint, Jest, JUnit, coverage, portable store configuration, external sample import, DB restart persistence and Playwright. .github/workflows/ci.yml runs additional build/backend checks. Inspect the results for the exact commit; do not claim passed tests without evidence.

## Engineering and review

- Follow existing Java/TypeScript naming, styles and package layout; avoid unnecessary dependencies and unrelated refactors. Write behavior-based regression tests for fixes and update corresponding API/architecture docs.
- Preserve branch boundaries: work in the authorized short-lived task/feature branch based on develop for new tasks; the existing Alexis branch is a migration source until approved. Follow [Gitflow](docs/GITFLOW.md): task/feature PRs into develop, release/hotfix via reviewed PRs into main and develop. No direct writes to main/develop, force pushes, history rewrites, merges, tags or PR approvals without explicit authorization and required team review.
- Use Conventional Commits; every contribution references its real task. Every AI-assisted commit clearly identifies AI use and the actual preserved prompt path and task reference. Never invent issue numbers or claim missing approvals.
- Use an already approved prompt when available; otherwise propose the prompt for review before using it. See [prompts/README.md](prompts/README.md). Historical unapproved records are evidence of usage, not proof of approval.
- Before a PR, verify required CI checks, describe changes and tests, request at least one other team member's approval, and resolve Copilot review comments. Check branch protection and the agreed branching strategy with the team.
- The student must understand and be able to defend the implementation and tradeoffs at the individual exam.

## Reference documents

[API](docs/API.md) · [Redux](docs/REDUX_ARCHITECTURE.md) · [Docker](docs/DOCKER.md) · [Video storage](docs/VIDEO_STORAGE.md) · [Security](docs/SECURITY_AND_REVIEW.md) · [Testing](docs/TESTING.md) · [Delivery](DELIVERY.md)
