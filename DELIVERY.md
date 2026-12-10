# Delivery of BrainNotFoundException — ProTube

> **Status reviewed: 10 December 2026 — integration candidate on feature/engagement-i18n.** The professor's announcement confirms 11 December 2026 at midnight as the final cutoff, DELIVERY.md, Docker Compose, port 8080, main, and sending any required secrets privately by email. This candidate includes PRs #5, #7 and #8 and the proposed PR #9 changes; full combined validation and final merge to main remain pending. Historical test metrics below refer to their linked revisions. ✅ = implemented/evidenced, ⚠️ = partial or pending validation, ❌ = not claimed.

## Revision and delivery scope

| Revision | Validation | Scope |
|---|---|---|
| [main — 63be74511522](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/63be745115225f0f55326567387dfebcb24d7ad2) | [Full validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861540), [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861590), 4 December | Current delivery branch as inspected 10 December. No Redux dependencies; Compose still uses the older POSTGRES_PASSWORD / PROTUBE_STORE_DIR configuration. |
| [Alexis — f1d23b21023f](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f1d23b21023fcd32ea301a4bb9db3bb5cde184ad) | [Full functional validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489), [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743463), 10 December | 117 Jest, 100 JUnit and 8 Playwright passed, including pagination, keyboard accessibility, responsive layouts, Swagger and VideoGrabber category import. |

At the earlier inspected snapshot Alexis was 49 commits ahead and 1 behind main; subsequent work increased divergence. These are divergence counts, not individual contribution counts. [Compare branches](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/compare/main...Alexis). No merge is authorized by this report. Recheck CI on any newer commit.

## Team

- Project: **BrainNotFoundException / ProTube** (Software Lab II, 103411, 2026/27).
- Team names as recorded in the existing Sprint 1 presentation, pending verification of full official names and institutional email addresses:

| Member | Institutional email |
|---|---|
| Alexis Cruz | Pending confirmation |
| Joan Rios | Pending confirmation |
| Martí Bardaji | Pending confirmation |

The source presentation is `ProTube_Sprint_1_Review_English_Sin_Diapositiva_5.pptx` (existing team material outside this repository). Do not infer email addresses from GitHub usernames. Development branches: Alexis, Joan and Marti.

## Frontend stack — React + Redux

✅ **Course React + Redux requirement now implemented on `Alexis`.** The application uses `redux` and `react-redux` with a typed Redux store for the shared catalog search query and selected video, used across navigation and watch pages. The Redux store initializes the query from the URL; tests are in `frontend/src/__tests__/videoStore.test.tsx`. See [Redux architecture](docs/REDUX_ARCHITECTURE.md) and [the documented AI prompt](prompts/REDUX_MIGRATION.md).

The upload draft's MP4/WebP `File` objects deliberately remain in local React state because they are not serializable Redux data. Authentication still relies on Spring Security's server-side HttpOnly session cookie, not on storing credentials in Redux. The integrated Redux changes passed full Alexis validation on 9 December; check the current HEAD before merging.

## MVP

| Feature | Done | Comments / evidence |
|---|:---:|---|
| Authentication (registration, login, logout) | ✅ | Spring Security, BCrypt, authenticated cookie sessions, CSRF protection, registration/login/logout flows. A signed-in user can reload the page without losing the current route or immediately being signed out while the session is valid. |
| View list of videos (including `videoGrabber`) | ✅ | Catalog, thumbnails and numbered JSON-to-PostgreSQL import verified with an external VideoGrabber-style fixture in the 9 December CI run. Actual team sample media and delivery-machine playback remain a separate manual check. Client-side pagination now renders 12 videos per page for the catalog and server-ranked search; navigation, history, reload, search and mobile fixture tests passed in [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543269324). The API still returns all matching metadata, not database-paginated responses. |
| Persistence using a real database (not H2/in memory) | ✅ | PostgreSQL 16 in Compose with persistent `pgdata` volume; production Spring profile uses PostgreSQL. H2 is used only in development/tests. |
| Upload videos for authenticated users | ✅ | Authenticated upload API, MP4 file storage and metadata persistence; optional custom WebP thumbnail or thumbnail generated from an MP4 frame in the browser. |
| Analytics for authenticated users | ✅ | Creator Studio displays video views, 28-day views, daily view history and comments for owned videos. |
| Play a video and show information | ✅ | Watch page shows MP4, title, creator, description, tags, category, comment threads and recommendations beside the player. A video requires its associated MP4 to exist in the active video store. |
| Sprint review/demo presentations | ⚠️ | Existing entry records that demos were made in class; confirm actual Sprint 1–4 presentations and attach evidence. |
| Search engine (title, description, etc.) | ✅ | Server-side search and frontend search, including no-results state. |
| Comments (replies, likes, etc.) | ✅ | Persistent comments, threaded replies and comment likes with backend/frontend tests. |
| User profile (avatar, description, etc.) | ✅ | Private editable profile, public creator profile, username change with duplicate validation, avatar upload and biography. |
| Video metadata editor | ✅ | Creator Studio editing of owned video title, description, tags, category and thumbnail with ownership checks. |
| E2E tests (Cypress, Selenium, etc.) | ✅ | Playwright: 8/8 scenarios passed on disposable Docker/PostgreSQL in [Alexis validation, 10 December](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489), including registration, upload, watch route and media availability, search, comments/replies, ownership, empty/not-found states, Swagger UI, pagination, keyboard accessibility and responsive reflow. |
| Containerized application delivery | ✅ | The integrated delivery candidate builds React into the Spring Boot JAR through Maven prod and starts only the application and PostgreSQL. Healthcheck probes backend port 8080; combined deployment validation pending. Docker startup, external-store import, database persistence and E2E passed on `Alexis` on 9 December (see evidence below). Actual delivery-machine media still require verification. |
| CI validation (GitHub Actions) | ✅ | Latest audited Alexis revision passed [both functional validation jobs](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489) and [additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743463). The separate [dependency audit](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743460) reports unresolved findings. Required unit-and-coverage/e2e checks are now configured for main and develop; validate the first integration PR. |
| **More than 50% test coverage** | ✅ | Latest audited unit run: 117/117 Jest and 100/100 JUnit tests; all configured coverage gates passed. Lines: 95.06% frontend and 96.67% backend. See metric breakdown below. |

### Environment variables configuration

| Variable | Purpose |
|---|---|
| ENV_PROTUBE_DB_USER | PostgreSQL username; defaults to protube |
| ENV_PROTUBE_DB_PASS | Required PostgreSQL password (course variable) |
| ENV_PROTUBE_STORE_DIR | Host folder with sample MP4/JSON/WebP files; defaults to ./store |
| ENV_PROTUBE_DB_HOST | db inside Compose |
| ENV_PROTUBE_DB | protube (set internally by Compose) |
| SPRING_PROFILES_ACTIVE | prod (PostgreSQL; set internally) |
| ENV_PROTUBE_GOOGLE_ENABLED | Optional Google OIDC; defaults to false |
| ENV_PROTUBE_GOOGLE_CLIENT_ID / ENV_PROTUBE_GOOGLE_CLIENT_SECRET | Required only when Google login is enabled; never commit credentials; provide privately to the professor |
| ENV_PROTUBE_GOOGLE_REDIRECT_URI | Defaults to http://localhost:8080/api/login/oauth2/code/google; must match the Google client configuration |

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

Open http://localhost:8080. Spring Boot serves React, API, media and Swagger directly from one application service; Maven prod bundles the SPA in the JAR. PostgreSQL uses db:5432 internally and is published on loopback port 5433 for local development.

#### Safe upgrades

Existing pgdata volumes retain their original roles and passwords. Use their current credentials or deliberately migrate them after a backup; environment changes do not reinitialize them. Switching to an external store does not copy files from the original named videos volume. Back up the database, named volume and external directory before migrating; do not mix unrelated catalog IDs. To restore access to the original named volume, explicitly set ENV_PROTUBE_STORE_DIR=videos and recreate the backend with docker compose up -d. Unsetting the variable now selects ./store instead. No files are automatically copied or deleted. Use a copy of irreplaceable sample content. Never run videoGrabber --recreate on a live store or docker compose down -v on important data.

#### Verify the import

```bash
docker compose logs --tail=100 backend
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
curl --fail http://localhost:8080/api/videos
```

On startup, numbered JSON records with matching MP4s are imported into PostgreSQL when the ID is new. Existing database edits take precedence and JSON files remain unchanged. Uploaded media and avatars use the mounted store; video metadata remains in PostgreSQL. Verify the sample title, thumbnail and playback, then restart the backend to verify persistence. CI now generates a disposable external-store fixture and uses a non-default database user. The audited 9 December Alexis run verified the fixture metadata and exact MP4/WebP bytes through HTTP, and verified registered-user persistence after DB/backend restart. Only the actual team video files and instructor-machine check remain unverified. These results postdate the original kickoff deadline and precede the confirmed extended date.

### Testing and CI evidence

Latest completed full functional application validation: [f1d23b21023f](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f1d23b21023fcd32ea301a4bb9db3bb5cde184ad), 10 December 2026.

| Check | Result |
|---|---|
| Frontend Jest | 117/117 tests |
| Backend JUnit | 100/100 tests; zero failures, errors or skips |
| Playwright Chromium | 8/8 scenarios, including Swagger UI, pagination, accessibility and responsive reflow |
| Frontend coverage | Lines 95.06% (886/932); statements 91.83%; functions 89.47%; branches 80.06% |
| Backend JaCoCo coverage | Lines 96.67% (841/870); instructions 97.21%; branches 86.61% |
| Docker / data integrity | Course variables, external fixture and media, PostgreSQL restart persistence passed |
| Repository hygiene, build and lint | Passed |
| Independent dependency security scan | Findings remain open; see [dependency review](docs/DEPENDENCY_SECURITY.md) |

**Total: 225 passed test cases** (117 + 100 + 8, without double-counting CI). [Validation and artifacts](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489) · [Additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743463). Both line coverage metrics exceed 90%; not every individual coverage metric exceeds 90%. The mandatory thresholds are unchanged. These results refer to the tested branch revision only. Earlier Maven Central HTTP 429 failures were transient download errors; subsequent complete runs passed.

- **[Successful Alexis security/hygiene validation, 9 December](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)** — tracked-file hygiene, unit/coverage and Docker E2E passed; [additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440794) passed. This is branch evidence after the original kickoff date.

- **[Successful Alexis validation, 9 December 2026](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893676)** — course variables, portable store default, external video metadata/media, database persistence after restart, Playwright, build, lint and coverage gates passed. [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893594) also passed. This is later branch evidence, not proof of the submitted main revision.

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
| OAuth or similar external login | ⚠️ | Optional Google OIDC implemented and automated validation passed on [PR #8](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/8), now merged into develop. Real Google consent/token exchange remains to be confirmed. See [setup](docs/GOOGLE_LOGIN.md). |
| Video ratings | ⚠️ | 1–5 stars per account/video, aggregate mean and count, persisted in PostgreSQL; implemented in PR #9, combined CI pending. |
| Mobile / responsiveness | ✅ | Public/private route reflow tests at 320, 768 and 1440 px passed in [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489); targeted overflow checks, not a complete visual audit on physical devices. |
| Favorite / liked videos | ✅ | Authenticated personal **Liked videos** list persisted in PostgreSQL. A second **Watch later** list is also provided. These are two built-in lists, not user-named playlists. |
| Subscriptions to users | ⚠️ | Subscribe/unsubscribe and private feed from followed creators; implemented in PR #9, combined CI pending. |
| Dark mode | ✅ | Dark/light selector with a browser-local preference, available on catalog and authentication routes. Targeted tests passed on PR #7 and combined PR #8. |
| Internationalization (i18n) | ⚠️ | English, Spanish and Catalan selector with persisted browser preference. Main navigation, catalog, auth and watch pages localized; advanced forms and some labels remain English. |
| Watch history and resume | ⚠️ | Private PostgreSQL-backed progress, recent history and resume/start-over controls; implemented in PR #9, combined CI pending. |
| Accessibility (a11y) | ⚠️ | Added keyboard skip link, semantic landmarks, mobile menu names, visible focus, contrast changes, reduced-motion styles, form instructions and tabular analytics. Targeted Jest/Chromium checks passed on 34e92796b497, analytics table Jest check passed on f6f709c4f2f6; complete WCAG/assistive technology audit and media captions not demonstrated. [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543938895). |
| Other: category filter and share link | ✅ | URL-based catalog category filtering before pagination and public watch link copying with manual fallback. Targeted tests passed on PR #7 and combined PR #8. |
| Other: recommended videos | ✅ | Suggestions beside the player based on shared category, creator and tags. |
| Other: thumbnails | ✅ | WebP image upload or client-side frame capture; WebP/browser codec support is required for automatic frame capture. |
| Other: editable usernames | ✅ | Unique public username can be changed through the profile. |

### Engineering

| Feature | Done | Comments |
|---|:---:|---|
| Quality tooling (ESLint, TypeScript, etc.) | ✅ | ESLint, TypeScript build, GitHub Actions CI and tests. Formatting warnings may still be present; successful lint does not mean zero warnings. |
| More than 90% test coverage | ✅ | Line coverage above 90% in both applications (95.06% frontend / 96.67% backend). Statement/instruction, function and branch figures are shown above; not all categories reach 90%. |
| External static storage (S3/Cloudinary) | ❌ | MP4/WebP stored in a mounted host directory or named Docker volume. |
| Cache (Redis/Memcached) | ❌ | Not implemented. |
| Design patterns | ✅ | Conventional Spring MVC/service/repository design and React component/context separation. No claim of formal advanced patterns beyond those used. |
| API / technical documentation | ✅ | Markdown API docs plus OpenAPI specification and interactive Swagger UI for 37 application operations in the combined candidate (28 baseline + Google status + 8 engagement operations; combined validation pending) at /swagger-ui.html; session/CSRF instructions in [API.md](docs/API.md). Historical MockMvc specification and Playwright Swagger UI checks passed through the previous nginx deployment; the integrated deployment must pass fresh CI. |
| Microservices | ❌ | Single Spring Boot backend. |
| Hexagonal architecture | ❌ | Not implemented. |
| Kubernetes | ❌ | Not implemented. |
| Cloud hosting (AWS/Azure/GCP) | ❌ | Not deployed on a hyperscaler. |

### Agile and team process

| Feature | Done | Comments / evidence |
|---|:---:|---|
| Sprint demos, daily sync, refinement, planning, retrospective | ⚠️ | Team needs to attach/link truthful evidence of ceremonies and presentations for each sprint; do not invent them. |
| Gitflow or similar branching strategy | ⚠️ | develop initialized from main on 9 December; [Gitflow audit](docs/GITFLOW.md) documents the professor's model, CI targets and proposed PR template. Historical task PRs went directly to main. Protected workflow used for merged PRs #5, #7 and #8; final release remains pending. |
| Pull request approvals, protections and Copilot review | ⚠️ | [Active ruleset](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/rules/29214479) covers main and develop, requires PRs, one approval, last-push approval, stale review dismissal, conversation resolution, squash-only merges, Copilot review and required CI checks. PRs #5, #7 and #8 were approved and squash-merged through develop; PR #9 and final main approval remain pending. |
| Project board and task backlog | ⚠️ | Acceptance criteria/stories tracked in [REQUIREMENT.md](REQUIREMENT.md). [Board](https://github.com/users/scruztcm/projects/2) exists as a referenced resource; actual task assignments, links and team visibility remain to be verified. |
| Confluence or alternative documentation | ⚠️ | Markdown docs exist; no separate Confluence workspace confirmed. |
| Slack or equivalent team communications | ⚠️ | Team must confirm evidence and platform if it wants to claim this improvement. |
| Miro diagrams | ❌ | Not verified. |
| Figma mockups | ❌ | Not verified. |

### Sprint evidence

| Official sprint | Evidence available | Still needed |
|---|---|---|
| Sprint 1 | Existing presentation file (team names and planned tasks) | Confirm actual presentation and shareable link |
| Sprint 2 | Not verified | Actual review/demo link and results |
| Sprint 3 | Not verified | Actual review/demo link and results |
| Sprint 4 | Not verified | Actual review/demo link and results |

The historical prompt filenames sprint-5 and sprint-6 are implementation records, not evidence of additional official sprint ceremonies. For each actual sprint, provide the committed/completed tasks, product demo, what went well, problems and next steps, as required by README.

### AI traceability

- [AI traceability audit](docs/AI_TRACEABILITY.md): 326 reachable commits at the audited Alexis snapshot, 186 explicitly AI-marked, 144 with prompt file paths and 42 without. Actual backlog item links and prior team approval remain unverified. Historical gaps are listed without rewriting commit history.

- Proposed shared configuration: [AGENTS.md](AGENTS.md) and [CLAUDE.md](CLAUDE.md). Both reflect the current architecture and refer to the course's approval rules. NFR-06/NFR-07 remain pending actual team approval and task links; these files do not establish prior approval.

- Shared AI prompt documentation exists in [prompts/](prompts/), including [review/hardening prompt](prompts/CODE_REVIEW_HARDENING.md) and [prompt guidelines](prompts/README.md).
- **Team to verify** the shared AI configuration was reviewed and approved, used by all members, and that AI-assisted commits reference both their prompt and the associated backlog task. Adding a prompt file alone does not demonstrate every required approval or link.
- Every team member should be able to explain and defend code and architectural choices, including AI-assisted changes, at the individual exam.

## Requirements follow-up

| Requirement | Evidence or open acceptance criterion |
|---|---|
| US-01 / US-02 | Registration, session restoration, duplicate/invalid credentials and logout verified by unit/integration and E2E tests. |
| US-03 | Editable profile and public handle privacy; avatar tests. |
| US-04 | Catalog and external fixture verified. Client-side 12-item pagination with URL state, previous/next, bounded page-number controls and search reset implemented. Multi-page Jest and Chromium tests passed in [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543269324); no claim of server-side pagination. |
| US-05 | Watch route, media bytes and not-found state verified; actual team media playback still needs manual verification. |
| US-06 / US-07 | Upload, metadata/thumbnail edit, owner restrictions and failure handling verified by tests. |
| US-08 | Backend relevance ranking, blank/no-match search and stale-response handling tested. |
| US-09 / US-10 | Comments, one-level replies and likes implemented and tested. |
| US-11 | Owned-video views, comment counts, 28-day analytics, empty/error states tested. |
| NFR-01 / NFR-02 / NFR-03 | PostgreSQL, disposable Docker and E2E evidence; delivery-machine media check pending. |
| NFR-04 | CI runs and passes; both permanent branches have required checks configured. Verify enforcement on the integration PR. |
| NFR-05 | Both coverage gates passed; exact metrics above. |
| NFR-06 / NFR-07 | Configuration and prompt files exist; prior approval by the team and real task references remain unverified. Retrospective documentation cannot establish prior approval. |

See [final team handoff](docs/FINAL_HANDOFF.md) for owner/admin actions, real evidence to attach and delivery-machine checks.

## Integrated deployment candidate

The professor's example bundles the React SPA into the Spring Boot backend. This branch adopts the same single-application deployment architecture, retaining our two-stage Docker build, PostgreSQL volume, required DB password, optional OAuth, and writable media store (necessary for uploads and avatars). `docker compose up --build -d` starts only `db` and `backend` on port 8080. CI validates the application service topology, bundled React HTML, direct SPA routes, missing media/assets, API, PostgreSQL persistence and existing browser tests. The new topology requires its own successful validation; earlier nginx test evidence is historical. Before switching from the old three-service deployment, run `docker compose down --remove-orphans` without `-v`.

## Final submission checklist

- [x] Deliverable source is present on [`main`](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/tree/main) and the [merged feature/documentation PR #3](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/3) is recorded.
- [x] Last available full `main` CI and E2E jobs succeeded on **4 December 2026**; more than 50% coverage evidenced.
- [x] Password and developer-local paths removed from the tracked IntelliJ `Production.run.xml` in the integrated source.
- [x] Generated H2 database removed from the current `Alexis` tree; local data and private environment files ignored. CI hygiene guard passed in the 9 December [validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791).
- [ ] **Confirm the previously exposed PostgreSQL password was rotated** wherever it was used; a historical commit still contains it. Review history remediation with repository owners; no history rewrite or rotation performed.
- [ ] Verify the three names against the official roster and add confirmed university emails.
- [x] External VideoGrabber-style fixture import and playback-media serving validated in Alexis CI.
- [ ] Confirm actual team sample MP4s/JSON/WebP can be loaded and played on the delivery machine.
- [x] Verify new US-04 pagination tests in [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543269324). Client-side pages implemented; actual delivery-machine media check remains separate.
- [x] Latest fully validated application revision passed 117 frontend, 100 backend and 8 E2E tests; Swagger verified and both line coverage metrics exceed 90%.
- [ ] Dependency advisories remain open; defer major Spring migration and any broad dependency upgrade until after delivery review.
- [ ] Attach actual links to Sprint 1–4 demos/reviews and verify team Agile evidence; Sprint 1 presentation material has been located but not uploaded.
- [x] Created develop from the existing main revision and prepared Gitflow documentation, CI targets and PR template on Alexis (after the original kickoff date).
- [x] Owner configured branch rulesets for main/develop, squash-only merges, required reviews/checks, Copilot review and automatic deletion of merged branches. Preserve long-lived contributor branches when merging.
- [ ] Confirm actual PR approvals and Copilot review resolution; shared AI prompt approval/traceability remain pending.
- [ ] Confirm the GitHub repository link was **emailed to the professor** by the confirmed extended deadline. No email delivery is claimed here.
- [ ] Integrate the reviewed Alexis changes through develop and main before the confirmed extended deadline; require approval and green checks.

**Delivery rule:** the course kickoff specifies 8 December 2026, delivery from `main`, and emailing the repository link. The professor's announcement confirms the extended deadline of 11 December 2026 at midnight, with the latest version on main, DELIVERY.md, Docker Compose and any necessary secrets sent privately to the professor.
