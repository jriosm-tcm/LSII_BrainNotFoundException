# Delivery of BrainNotFoundException — ProTube

> **Status reviewed: 9 December 2026 (Alexis).** This report distinguishes historical main evidence from post-deadline Alexis validation. `main` is the delivery branch; changes made after the deadline may not be evaluated. ✅ = implemented/evidenced, ⚠️ = implemented or planned but missing team confirmation or evidence, ❌ = not claimed.

## Team

- Project: **BrainNotFoundException / ProTube**.
- Development branches include [`Alexis`](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/tree/Alexis), `Joan` and `Marti`. Branch names alone are **not** a substitute for the roster.
- **Team action required:** insert each member's confirmed full name and institutional email before submission; do not use placeholder identities.

## Frontend stack — React + Redux

✅ **Course React + Redux requirement now implemented on `Alexis`.** The application uses `redux` and `react-redux` with a typed Redux store for the shared catalog search query and selected video, used across navigation and watch pages. The Redux store initializes the query from the URL; tests are in `frontend/src/__tests__/videoStore.test.tsx`. See [Redux architecture](docs/REDUX_ARCHITECTURE.md) and [the documented AI prompt](prompts/REDUX_MIGRATION.md).

The upload draft's MP4/WebP `File` objects deliberately remain in local React state because they are not serializable Redux data. Authentication still relies on Spring Security's server-side HttpOnly session cookie, not on storing credentials in Redux. The integrated Redux changes passed full Alexis validation on 9 December; check the current HEAD before merging.

## MVP

| Feature | Done | Comments / evidence |
|---|:---:|---|
| Authentication (registration, login, logout) | ✅ | Spring Security, BCrypt, authenticated cookie sessions, CSRF protection, registration/login/logout flows. A signed-in user can reload the page without losing the current route or immediately being signed out while the session is valid. |
| View list of videos (including `videoGrabber`) | ⚠️ | Video catalog, thumbnails and legacy videoGrabber JSON-to-PostgreSQL import are implemented. The team must provide actual sample MP4/JSON files and confirm that imported videos play in the delivery environment. |
| Persistence using a real database (not H2/in memory) | ✅ | PostgreSQL 16 in Compose with persistent `pgdata` volume; production Spring profile uses PostgreSQL. H2 is used only in development/tests. |
| Upload videos for authenticated users | ✅ | Authenticated upload API, MP4 file storage and metadata persistence; optional custom WebP thumbnail or thumbnail generated from an MP4 frame in the browser. |
| Analytics for authenticated users | ✅ | Creator Studio displays video views, 28-day views, daily view history and comments for owned videos. |
| Play a video and show information | ✅ | Watch page shows MP4, title, creator, description, tags, category, comment threads and recommendations beside the player. A video requires its associated MP4 to exist in the active video store. |
| Sprint review/demo presentations | ⚠️ | The team must link or provide its actual sprint presentations and review evidence. Software alone cannot prove that ceremonies occurred. |
| Search engine (title, description, etc.) | ✅ | Server-side search and frontend search, including no-results state. |
| Comments (replies, likes, etc.) | ✅ | Persistent comments, threaded replies and comment likes with backend/frontend tests. |
| User profile (avatar, description, etc.) | ✅ | Private editable profile, public creator profile, username change with duplicate validation, avatar upload and biography. |
| Video metadata editor | ✅ | Creator Studio editing of owned video title, description, tags, category and thumbnail with ownership checks. |
| E2E tests (Cypress, Selenium, etc.) | ✅ | Playwright automated browser tests run against a disposable Docker-based application; latest verified [`main` E2E run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861540) completed successfully on 4 December 2026. |
| Containerized application delivery | ✅ | Docker Compose builds frontend (nginx), Spring Boot backend and PostgreSQL. Healthcheck is a basic TCP probe of backend port 8080; the frontend no longer waits for backend `service_healthy`. Docker startup, external-store import, database persistence and E2E passed on `Alexis` on 9 December (see evidence below). Actual delivery-machine media still require verification. |
| CI validation (GitHub Actions) | ✅ | Build, ESLint, Jest, JUnit, JaCoCo, database persistence restart check and Playwright E2E. [Validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861540) and [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861590) on `main` succeeded on 4 December 2026. |
| **More than 50% test coverage** | ✅ | Frontend: 83.08% lines, 79.80% statements, 74.79% functions, 64.67% branches; **70/70 Jest** tests passed. Backend: **66/66 JUnit** tests passed and JaCoCo reported all configured coverage checks met. Report is based on the verified 4 December `main` build. |

### Environment variables configuration

| Variable | Purpose |
|---|---|
| ENV_PROTUBE_DB_USER | PostgreSQL username; defaults to protube |
| ENV_PROTUBE_DB_PASS | Required PostgreSQL password (course variable) |
| ENV_PROTUBE_STORE_DIR | Host folder with sample MP4/JSON/WebP files; defaults to ./store |
| ENV_PROTUBE_DB_HOST | db inside Compose |
| ENV_PROTUBE_DB | protube |
| SPRING_PROFILES_ACTIVE | prod (PostgreSQL) |

The backend retains support for legacy ENV_PROTUBE_DB_PWD for direct execution. Never commit actual credentials.

### How to run the project

#### Configuration and launch

Set the course variables directly in your shell; a .env file is not required if they are exported. Run from the repository root.

```bash
export ENV_PROTUBE_DB_USER=protube
export ENV_PROTUBE_DB_PASS='your-local-password'
export ENV_PROTUBE_STORE_DIR=./store
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

PowerShell:

```powershell
$env:ENV_PROTUBE_DB_USER = "protube"
$env:ENV_PROTUBE_DB_PASS = "your-local-password"
$env:ENV_PROTUBE_STORE_DIR = "./store"
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

Alternatively copy .env.example to an untracked .env. DB user defaults to protube; ENV_PROTUBE_DB_PASS is required. If migrating an old .env, rename POSTGRES_PASSWORD to ENV_PROTUBE_DB_PASS without changing its existing value. Compose itself maps the course variable to the PostgreSQL image's POSTGRES_PASSWORD. The store variable is optional: if unset or empty, Compose mounts ./store relative to the project root. Put the existing videoGrabber files there before starting. The explicit variable can select a different absolute or ./relative host directory. The directory is mounted read/write at /data/videos, the backend's internal store path. It must be accessible to Docker Desktop.

Open http://localhost:8080. Nginx serves React and proxies API and media to Spring Boot. PostgreSQL uses db:5432 internally and is published on loopback port 5433 for local development.

#### Safe upgrades

Existing pgdata volumes retain their original roles and passwords. Use their current credentials or deliberately migrate them after a backup; environment changes do not reinitialize them. Switching to an external store does not copy files from the original named videos volume. Back up the database, named volume and external directory before migrating; do not mix unrelated catalog IDs. To restore access to the original named volume, explicitly set ENV_PROTUBE_STORE_DIR=videos and recreate the backend with docker compose up -d. Unsetting the variable now selects ./store instead. No files are automatically copied or deleted. Use a copy of irreplaceable sample content. Never run videoGrabber --recreate on a live store or docker compose down -v on important data.

#### Verify the import

```bash
docker compose logs --tail=100 backend
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
curl --fail http://localhost:8080/api/videos
```

On startup, numbered JSON records with matching MP4s are imported into PostgreSQL when the ID is new. Existing database edits take precedence and JSON files remain unchanged. Uploaded media and avatars use the mounted store; video metadata remains in PostgreSQL. Verify the sample title, thumbnail and playback, then restart the backend to verify persistence. CI now generates a disposable external-store fixture and uses a non-default database user. Fresh CI and instructor-machine validation are still required.

The updated Docker configuration is pending fresh CI and instructor-machine validation. Historical results below do not verify these changes. The update is after the documented 8 December deadline.

### Testing and CI evidence

- **[Successful Alexis security/hygiene validation, 9 December](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)** — tracked-file hygiene, unit/coverage and Docker E2E passed; [additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440794) passed. This is branch evidence after the deadline.

- **[Successful Alexis validation, 9 December 2026](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893676)** — course variables, portable store default, external video metadata/media, database persistence after restart, Playwright, build, lint and coverage gates passed. [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893594) also passed. This is post-deadline branch evidence, not proof of the submitted main revision.

- **[Successful `main` ProTube PR validation: 4 December 2026](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861540)** — `unit-and-coverage` and `e2e` both passed; frontend 70 tests, backend 66 tests, JaCoCo gates passed. Frontend coverage: lines 83.08%, statements 79.80%, functions 74.79%, branches 64.67%.
- **[Successful `main` ProTube CI: 4 December 2026](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861590)** — frontend and backend jobs passed.
- **[Successful `Alexis` full validation: 4 December 2026](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47388330467)** — unit/coverage and E2E jobs passed on the then-current branch commit.
- See [test commands and strategy](docs/TESTING.md). Local E2E tests create accounts, upload real videos and post comments: run only against a **disposable** database and videos volume, never an existing personal dataset.
- **Limit:** these are the most recently verified runs, not evidence that any unrun commits or changes made later also passed.

## Improvements

Optional improvements are not MVP requirements. Features not implemented must not be presented as complete.

### Product

| Feature | Done | Comments |
|---|:---:|---|
| OAuth or similar external login | ❌ | Google OAuth is not demonstrated as a working feature. |
| Video ratings | ❌ | No separate star/rating feature; comment likes are MVP and personal video likes are a separate feature. |
| Mobile / responsiveness | ✅ | Responsive styles for catalog, player, Studio and navigation; visual review on a mobile viewport is still advisable. |
| Favorite / liked videos | ✅ | Authenticated personal **Liked videos** list persisted in PostgreSQL. A second **Watch later** list is also provided. These are two built-in lists, not user-named playlists. |
| Subscriptions to users | ❌ | Not implemented. |
| Dark mode | ✅ | Dark UI theme. |
| Internationalization (i18n) | ❌ | Not implemented as a language-switching system. |
| Accessibility (a11y) | ⚠️ | Semantic markup/labels; no complete accessibility audit evidenced. |
| Other: recommended videos | ✅ | Suggestions beside the player based on shared category, creator and tags. |
| Other: thumbnails | ✅ | WebP image upload or client-side frame capture; WebP/browser codec support is required for automatic frame capture. |
| Other: editable usernames | ✅ | Unique public username can be changed through the profile. |

### Engineering

| Feature | Done | Comments |
|---|:---:|---|
| Quality tooling (ESLint, TypeScript, etc.) | ✅ | ESLint, TypeScript build, GitHub Actions CI and tests. Formatting warnings may still be present; successful lint does not mean zero warnings. |
| More than 90% total coverage | ❌ | Not achieved in latest verified overall frontend measures; frontend line coverage 83.08%. Mandatory >50% gate **is** met. |
| External static storage (S3/Cloudinary) | ❌ | MP4/WebP stored in a mounted host directory or named Docker volume. |
| Cache (Redis/Memcached) | ❌ | Not implemented. |
| Design patterns | ✅ | Conventional Spring MVC/service/repository design and React component/context separation. No claim of formal advanced patterns beyond those used. |
| API / technical documentation | ✅ | Markdown API, testing, security/review, Docker and video storage documentation in [docs/](docs/); Swagger is not claimed. |
| Microservices | ❌ | Single Spring Boot backend. |
| Hexagonal architecture | ❌ | Not implemented. |
| Kubernetes | ❌ | Not implemented. |
| Cloud hosting (AWS/Azure/GCP) | ❌ | Not deployed on a hyperscaler. |

### Agile and team process

| Feature | Done | Comments / evidence |
|---|:---:|---|
| Sprint demos, daily sync, refinement, planning, retrospective | ⚠️ | Team needs to attach/link truthful evidence of ceremonies and presentations for each sprint; do not invent them. |
| Gitflow or similar branching strategy | ✅ | Team branches (`Alexis`, `Joan`, `Marti`) and PR-based merges into `main`. This is Gitflow-like, **not** the complete tutorial model (no verified `develop`/`release`/`hotfix` process). See [merged PR #3](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/3). |
| Pull request approvals, protections and Copilot review | ⚠️ | GitHub shows merged PRs, but approval of the latest push, enabled branch rulesets and resolution of all Copilot comments have **not** been independently verified. Team should verify these requirements. |
| Project board and task backlog | ✅ | GitHub Projects board used; acceptance criteria/stories tracked in [REQUIREMENT.md](REQUIREMENT.md). [Board](https://github.com/users/scruztcm/projects/2) (team to verify visibility). |
| Confluence or alternative documentation | ⚠️ | Markdown docs exist; no separate Confluence workspace confirmed. |
| Slack or equivalent team communications | ⚠️ | Team must confirm evidence and platform if it wants to claim this improvement. |
| Miro diagrams | ❌ | Not verified. |
| Figma mockups | ❌ | Not verified. |

### AI traceability

- [AI traceability audit](docs/AI_TRACEABILITY.md): 326 reachable commits at the audited Alexis snapshot, 186 explicitly AI-marked, 144 with prompt file paths and 42 without. Actual backlog item links and prior team approval remain unverified. Historical gaps are listed without rewriting commit history.

- Proposed shared configuration: [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md). Both reflect the current architecture and refer to the course's approval rules. NFR-06/NFR-07 remain pending actual team approval and task links; these files do not establish prior approval.

- Shared AI prompt documentation exists in [prompts/](prompts/), including [review/hardening prompt](prompts/CODE_REVIEW_HARDENING.md) and [prompt guidelines](prompts/README.md).
- **Team to verify** the shared AI configuration was reviewed and approved, used by all members, and that AI-assisted commits reference both their prompt and the associated backlog task. Adding a prompt file alone does not demonstrate every required approval or link.
- Every team member should be able to explain and defend code and architectural choices, including AI-assisted changes, at the individual exam.

## Final submission checklist

- [x] Deliverable source is present on [`main`](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/tree/main) and the [merged feature/documentation PR #3](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/3) is recorded.
- [x] Last available full `main` CI and E2E jobs succeeded on **4 December 2026**; more than 50% coverage evidenced.
- [x] Password and developer-local paths removed from the tracked IntelliJ `Production.run.xml` in the integrated source.
- [x] Generated H2 database removed from the current `Alexis` tree; local data and private environment files ignored. CI hygiene guard passed in the 9 December [validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791).
- [ ] **Confirm the previously exposed PostgreSQL password was rotated** wherever it was used; a historical commit still contains it. Review history remediation with repository owners; no history rewrite or rotation performed.
- [ ] Add full names and university emails of **all** team members.
- [ ] Confirm videoGrabber sample MP4s/JSON can be loaded and played in the delivery environment.
- [ ] Attach actual links to sprint demos/reviews and verify team Agile evidence.
- [ ] Confirm PR approval/protection/Copilot reviews and shared AI prompt approval/traceability.
- [ ] Confirm the GitHub repository link was **emailed to the professor** by the **8 December 2026** deadline. No email delivery is claimed here.
- [ ] Merge any newer `Alexis`-only documentation into `main` using team-approved PR **only if allowed by the course deadline**. Do not claim later commits will be evaluated.

**Delivery rule:** the course kickoff specifies **8 December 2026**, delivery from `main`, and emailing the repository link. Late commits are ignored.
