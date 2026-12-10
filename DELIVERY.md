# Final delivery — BrainNotFoundException / ProTube

Software Lab II (103411), 2026–2027 · 10 December 2026

This release contains the application integrated in [develop](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a3d51ee9b747271632e5fff639df0ba98e2d7c60) through reviewed PRs #5, #7, #8, #9 and #10. The final submission is the version on main after the reviewed [release PR #6](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/6). The professor confirmed the extended deadline of 11 December 2026 at midnight.

## Team

| Member | Institutional email |
|---|---|
| Alexis Cruz | scruz@edu.tecnocampus.cat |
| Joan Rios | jriosm@edu.tecnocampus.cat |
| Martí Bardaji | mbardajic@edu.tecnocampus.cat |

Names and institutional addresses confirmed by the team member preparing this release.

## Running the project

Prerequisite: Docker Engine with Docker Compose (or Docker Desktop). No local Java, Maven or Node installation is required. Run the following from the repository root, using `docker-compose.yml`.

### Environment variables

| Variable | Required / default | Purpose |
|---|---|---|
| ENV_PROTUBE_DB_USER | Default: protube | PostgreSQL account |
| ENV_PROTUBE_DB_PASS | Default: protube | Local evaluation fallback; override with a strong password for other use |
| ENV_PROTUBE_STORE_DIR | Default: ./store | Host directory containing MP4, JSON and WebP files |
| ENV_PROTUBE_GOOGLE_ENABLED | Default: false | Enable optional Google OpenID Connect login |
| ENV_PROTUBE_GOOGLE_CLIENT_ID | Only if Google login enabled | Google OAuth client ID |
| ENV_PROTUBE_GOOGLE_CLIENT_SECRET | Only if Google login enabled | Google OAuth client secret |
| ENV_PROTUBE_GOOGLE_REDIRECT_URI | Default: http://localhost:8080/api/login/oauth2/code/google | Authorized OAuth callback URL |

Compose sets the internal database host to db, database name (ENV_PROTUBE_DB) to protube, Spring profile to prod and the internal media directory to /data/videos. The backend also supports the historical ENV_PROTUBE_DB_PWD variable for direct execution; Compose uses ENV_PROTUBE_DB_PASS.

Set the variables directly in the shell or copy .env.example to an untracked .env. Actual secrets are not included in this repository. Any required shared credentials should be sent to the professor privately by email, as instructed. A fresh local evaluation instance can start with `docker compose up --build -d` without defining any course variables; the default password is `protube`, which is deliberately compatible with the instructor's example, not a secure production credential. Override it with a strong password outside isolated local evaluation. No pre-existing team credential is required. Existing database volumes retain their initialized credentials. Google login is disabled by default and the normal registration/login flow works without Google credentials. See [Google setup](docs/GOOGLE_LOGIN.md).

### Launch

Bash:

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

Replace the example password with your own and point the store to the actual VideoGrabber directory. Open **http://localhost:8080**. Swagger UI: **http://localhost:8080/swagger-ui.html**.

### Production architecture

- The Maven prod profile builds React/TypeScript and packages the compiled SPA into the executable Spring Boot JAR. The Docker build verifies that the JAR contains the SPA.
- Compose launches exactly two services: backend (Spring Boot serving React, REST API, media and Swagger on port 8080) and db (PostgreSQL 16 Alpine). There is no separate Nginx/frontend service.
- PostgreSQL persists in the pgdata volume; its port is also available on host loopback 5433. The application uses db:5432 internally.
- The external video store is writable, unlike the read-only example in the course, because authenticated uploads and avatars must be saved. Startup imports numbered JSON metadata when the corresponding MP4 exists and the ID is new. Existing database edits take precedence. No source media are copied or removed automatically.
- Docker health checks and the prod profile are configured. H2 is restricted to development/tests.

See [architecture](docs/ARCHITECTURE.md), [Docker](docs/DOCKER.md), [video storage](docs/VIDEO_STORAGE.md) and [development](DEVELOPMENT.md).

### Data and upgrades

For an existing deployment, back up database and media first. Existing PostgreSQL volumes retain their initialized credentials; changing environment variables alone does not reset them. If migrating from the previous three-service deployment, run `docker compose down --remove-orphans` before rebuilding, **without -v**. This removes the old frontend container occupying port 8080 while preserving data. The optional named media volume is available by explicitly setting ENV_PROTUBE_STORE_DIR=videos; the default is the external ./store directory. Do not mix unrelated catalog IDs. Stop with `docker compose down`, not `down -v`.

Verify the import:

```bash
docker compose logs --tail=100 backend
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
curl --fail http://localhost:8080/api/videos
```

## MVP and requirements

| Feature / requirement | Status | Implementation |
|---|---|---|
| US-01 Registration | Implemented | Registration, validation, unique email and username |
| US-02 Login | Implemented | Spring Security, BCrypt, server-side session cookies, CSRF, session restoration and logout |
| US-03 Profile | Implemented | Editable username, biography and avatar; public creator profile |
| US-04 Catalog | Implemented | VideoGrabber-style metadata import, thumbnails, 12 videos per page, URL-driven pagination |
| US-05 Watch video | Implemented | MP4 playback, details, creator, tags, category, not-found/error handling |
| US-06 Upload | Implemented | Authenticated MP4 upload, metadata and custom/generated WebP thumbnail |
| US-07 Edit video | Implemented | Owner-only metadata and thumbnail editing |
| US-08 Search | Implemented | Backend relevance ranking over title, description, tags and category; empty-state handling |
| US-09 Comments | Implemented | Persistent comments |
| US-10 Replies and likes | Implemented | One-level replies and comment likes |
| US-11 Analytics | Implemented | Creator Studio: owned-video views, daily history and comment counts |
| React + Redux | Implemented | Typed shared store for catalog query and selected video; non-serializable upload drafts kept in React state |
| NFR-01 PostgreSQL | Implemented | Production persistence in PostgreSQL, not H2 |
| NFR-02 E2E | Verified | 12 Chromium scenarios against disposable Docker/PostgreSQL |
| NFR-03 Docker | Verified | Single application container plus PostgreSQL, port 8080, external media and restart persistence |
| NFR-04 CI | Verified | Protected branches with required unit-and-coverage and e2e checks |
| NFR-05 Coverage >50% | Verified | Both line-coverage metrics exceed 90% in the validated integrated revision |
| NFR-06 / NFR-07 AI configuration and prompts | Partial evidence | Shared configuration and prompt files exist; historical prior approval and actual task-link gaps remain |
| Sprint reviews / presentations | Partial evidence | Sprint 1 presentation material identified; full Sprint 1–4 review records and links not independently verified |

See [requirements](REQUIREMENT.md) and [Redux architecture](docs/REDUX_ARCHITECTURE.md). Actual team sample media should be smoke-tested on the delivery machine; CI uses generated disposable VideoGrabber-style media.

## Improvements delivered

| Improvement | Implementation and scope |
|---|---|
| Dark/light mode | Persistent browser preference on catalog and authentication routes |
| Category filtering | URL-driven filter before pagination; preserves the search query |
| Share video | Copy a public watch link; selectable fallback if clipboard access fails |
| Favorites / watch later | Two built-in personal video lists persisted in PostgreSQL |
| Video ratings | One 1–5 star rating per account/video, aggregate mean and count |
| Subscriptions | Subscribe/unsubscribe to creators and a private subscriptions feed |
| Watch history / resume | Private persisted playback progress, recent history and resume/start-over controls |
| Internationalization | English, Spanish and Catalan selector; navigation, catalog, login, watch and creator surfaces translated; some advanced forms and labels remain English |
| Google OAuth | Optional OIDC login; automated configuration, account provisioning and redirect tests pass. Live Google consent/token exchange remains unverified. Email collisions are rejected; automatic account linking is not implemented. |
| Responsive design | Targeted layout tests at 320, 768 and 1440 px |
| Accessibility | Keyboard navigation, skip link, landmarks, visible focus, contrast, reduced motion, form instructions and analytics table; not a full WCAG audit |
| Recommendations | Related videos based on category, creator and tags |
| Thumbnails | WebP upload and browser frame capture |
| API documentation | OpenAPI/Swagger UI with 37 application REST operations; cookie session and CSRF guidance |
| Engineering | Spring MVC/service/repository separation, React components, TypeScript, ESLint, Jest, JUnit, JaCoCo, Playwright and CI |
| Coverage | More than 90% line coverage in both applications on the validated integrated revision |

Not claimed: microservices, hexagonal architecture, Redis, cloud/object storage, Kubernetes, cloud hosting, complete translation or full accessibility certification. See [engagement](docs/ENGAGEMENT.md), [Google login](docs/GOOGLE_LOGIN.md), [API](docs/API.md) and [testing](docs/TESTING.md).

## Testing evidence

Latest completed functional application validation: [integrated PR #10](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/10), commit [aecac925e8b1](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/aecac925e8b15f9224126fddd3a02f452f332575), 10 December 2026. Its tree was squash-merged into develop, commit [a3d51ee9b747](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a3d51ee9b747271632e5fff639df0ba98e2d7c60). The final release adds documentation; the release PR has its own required checks.

| Check | Result |
|---|---|
| Jest | 128/128 tests, 19 suites |
| JUnit | 112/112 tests, zero failures, errors or skips |
| Playwright Chromium | 12/12 scenarios |
| Frontend coverage | Lines 92.47%, statements 86.42%, branches 74.44%, functions 81.08% |
| Backend JaCoCo | Lines 96.28% (984/1022), instructions 96.28% (6309/6553), branches 84.05% (369/439) |
| Docker and persistence | Passed: single application service, SPA routing, missing assets/media, exact fixture media bytes, database restart and browser scenarios |
| Build, hygiene and lint | Passed; ESLint reported 787 warnings and zero errors |
| Dependency audit | Findings remain open |

**252 passing test cases** (128 + 112 + 12; not double-counting CI). Both line coverage metrics exceed 90%; other individual metrics do not all exceed 90%.

- [Integrated full validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48659365525)
- [Additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48659365493)
- [Independent dependency audit](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48659365556) — failed due to unresolved advisories.
- [Earlier combined feature validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48657136864)

Earlier Maven Central HTTP 429 failures were transient download errors; the rerun of integrated validation passed. Local E2E tests mutate the database/store, so run them only with disposable data. See [test commands](docs/TESTING.md) and [dependency security](docs/DEPENDENCY_SECURITY.md).

## Team organization and Git workflow

The project uses the individual development branches Alexis, Joan and Marti, and the permanent main and develop branches. The final integration uses short-lived feature and release branches with pull requests, teammate approval, required CI and squash merges. The GitHub project board is [here](https://github.com/users/scruztcm/projects/2); actual historical task assignments and complete sprint records remain to be confirmed rather than reconstructed.

The following integration reviews are recorded in GitHub:

| PR | Scope | Review and integration |
|---|---|---|
| [#5](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/5) | Base MVP, Redux, tests, security hardening and Docker | Joan approved and squash-merged into develop |
| [#7](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/7) | Theme, categories, sharing | Joan approved and squash-merged into develop |
| [#8](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/8) | Optional Google OIDC | Joan approved and squash-merged into develop |
| [#9](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/9) | Ratings, subscriptions, history, i18n | Joan approved and squash-merged into develop |
| [#10](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/10) | Integrated Spring Boot + React production deployment | Joan approved and squash-merged into develop |
| [#6](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/6) | Final release to main | Review and required checks recorded in the PR itself |

The [active branch ruleset](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/rules/29214479) requires reviews, approval of the latest push, conversation resolution, required CI and squash merging for main/develop. The release branch preserves develop and contributor branches when automatic deletion of merged branches is enabled. Historical work preceded the final protected Gitflow setup. Individual contribution should be assessed from actual commits and reviews, not inferred from branch divergence or fabricated allocations.

Sprint 1 presentation material exists outside the repository. Complete Sprint 1–4 demo/review links, ceremonies and historical task assignments are not verified in this report. See [Gitflow](docs/GITFLOW.md) and [branch review](docs/BRANCH_REVIEW.md).

### AI traceability

Shared configuration is in [AGENTS.md](AGENTS.md), imported by [CLAUDE.md](CLAUDE.md). AI-assisted implementation and review records are in [prompts/](prompts/). The [historical audit](docs/AI_TRACEABILITY.md) records the gaps in explicit AI marking, prompt references and actual backlog references at its audited snapshot. The final integration commits identify AI use and reference their prompt records. Prior team agreement and actual task references must be supported by real evidence; the presence of a prompt file or a later code approval does not prove prior approval. No retrospective approval or task is invented. Every team member must be able to explain the code and architectural choices.

## Known limitations and submission notes

- The independent dependency audit reports unresolved findings; passing functional CI does not establish that the application is vulnerability-free. Major upgrades were deferred.
- Tracked local H2 data and exposed credentials were removed from the current source; historical Git data may still contain previously exposed credentials. Rotation and historical remediation are not confirmed. Real secrets must remain outside Git.
- Live Google consent and the team's actual external media have not been independently smoke-tested on the delivery machine. Google login remains optional.
- The release report records confirmed team names, validated software and actual review evidence. Historical sprint and AI approval gaps are explicitly described above.
- The professor requires the latest version on main, this DELIVERY.md, a runnable Compose configuration with the stated environment variables, port 8080 and private email transmission of any required secrets. Final release approval, merge and any email transmission are recorded separately; this document does not claim that an email has already been sent.

Repository: https://github.com/jriosm-tcm/LSII_BrainNotFoundException
