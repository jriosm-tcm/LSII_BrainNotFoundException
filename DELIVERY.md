# Delivery of BrainNotFoundException — ProTube

> **Delivery checklist (4 December 2026).** This file replaces the original blank template. The state below distinguishes implemented functionality from successful acceptance on a fresh machine. Review and update it before the final delivery from `main`.

## Team

- Alexis — contributor, branch [`Alexis`](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/tree/Alexis).
- **Team review needed:** replace this line with the full names and university emails of all members before submission. Do not retain fictitious names.

## MVP

Legend: ✅ implemented and supported by code/tests; ⚠️ implemented but acceptance evidence or clean-run validation still needed.

| Feature | Done | Comments / evidence |
|---|:---:|---|
| Authentication (registration, login, logout) | ✅ | Spring Security, persistent users and password hashing; registration and login tests. Session implementation depends on the version integrated into `main`. |
| View list of videos (including `videoGrabber`) | ⚠️ | Catalog and imported legacy metadata supported; verify that videoGrabber MP4s and thumbnails are present and playable in the delivered environment. Fresh Docker volumes start without example videos. |
| Persistence using a database (not in memory or H2) | ✅ | PostgreSQL 16, Docker `pgdata` named volume; backend uses PostgreSQL in `prod`. H2 is development-only. |
| Upload videos for authenticated users | ✅ | Authenticated upload API and UI; MP4/thumbnail files stored in the persistent `videos` volume. |
| Analytics for authenticated users | ✅ | Video views, comments and likes shown in Studio for the creator; verify UI with a populated account in the final demo. |
| Play a video and show metadata/comments | ✅ | Watch page, MP4 serving, video metadata, comment listing; actual playback requires the MP4 to be in the video volume. |
| Presentations of progress at sprint reviews/demos | ⚠️ | Team must attach or link sprint presentations and confirm completed reviews; source code alone cannot prove ceremonies. |
| Search engine (title/description) | ✅ | Search API and frontend search, including empty-state handling. |
| Comments, replies and likes | ✅ | Persistent comments, replies and comment likes; controller/frontend test coverage. |
| User profile (avatar, description, etc.) | ✅ | Own profile editing, avatar upload and public creator profiles. |
| Video metadata editor (tags, description, category, etc.) | ✅ | Creator Studio metadata editor and ownership checks. |
| E2E tests (Cypress, Selenium, etc.) | ⚠️ | Playwright E2E suite exists. The most recent full `main` validation did **not** finish: Docker backend became `unhealthy` before Playwright ran. Do not report the latest E2E run as green. |
| Use of containerization (Docker Compose) | ⚠️ | `docker-compose.yml` defines PostgreSQL, Spring Boot and nginx/React; startup has been demonstrated locally, but the latest GitHub Docker healthcheck blocked a clean CI start. |
| Validation through GitHub Actions CI | ⚠️ | CI workflow runs build/lint/unit coverage; the latest `ProTube CI` passed, but `ProTube PR validation` failed in Docker setup. See evidence below. |
| **Everything tested with >50% coverage** | ✅ | On `main`, latest unit-and-coverage job passed the coverage gates: frontend 93.29% lines, 89.97% statements; backend JaCoCo coverage checks passed. Tests: 70 Jest and 62 JUnit passed. E2E still needs a successful final run. |

### Environment variables configuration

The **Docker** setup requires one local file `.env`, which is deliberately not committed:

```dotenv
POSTGRES_PASSWORD=replace-with-a-strong-local-password
```

Create it from `.env.example` and replace the example value. The application is configured **by Compose** with:

| Variable | Purpose | Docker value |
|---|---|---|
| `POSTGRES_PASSWORD` | PostgreSQL container password | Read from local `.env` |
| `ENV_PROTUBE_DB_HOST` | Database hostname | `db` |
| `ENV_PROTUBE_DB` | Database name | `protube` |
| `ENV_PROTUBE_DB_USER` | Database username | `protube` |
| `ENV_PROTUBE_DB_PWD` | Backend database password | Read from `POSTGRES_PASSWORD` |
| `ENV_PROTUBE_STORE_DIR` | MP4/metadata directory inside container | `/data/videos` |
| `SPRING_PROFILES_ACTIVE` | Backend profile | `prod` |
| `SPRING_JPA_HIBERNATE_DDL_AUTO` | Local/demo schema updates | `update` |
| `ENV_PROTUBE_GOOGLE_CLIENT_ID`, `ENV_PROTUBE_GOOGLE_CLIENT_SECRET` | Placeholder configuration; Google OAuth is not claimed as working | `unused` |

**Naming note:** the starter delivery template mentions `ENV_PROTUBE_DB_PASS`, but the actual ProTube backend reads `ENV_PROTUBE_DB_PWD`. Follow the real `docker-compose.yml` and `application.properties` settings.

**Running via IntelliJ:** configure the database variables and a valid `ENV_PROTUBE_STORE_DIR` for that machine; do not commit real passwords or absolute developer paths in `.run/Production.run.xml`. If PostgreSQL is exposed from Docker locally on port 5433, set `SPRING_DATASOURCE_URL=jdbc:postgresql://127.0.0.1:5433/protube` in the *local* IDE run configuration. That host-port mapping is for local development and is not required for containers to communicate.

### How to run the project (Docker — recommended)

Prerequisite: Docker Desktop / Docker Engine with Compose. No local Maven, Java, Node.js or system PostgreSQL is required for this method.

```bash
git clone https://github.com/jriosm-tcm/LSII_BrainNotFoundException.git
cd LSII_BrainNotFoundException
cp .env.example .env
# Edit .env and set POSTGRES_PASSWORD to a strong local password.
docker compose up --build -d
docker compose ps
```

Open **http://localhost:8080**. The nginx frontend routes `/api/**` and `/media/**` to the backend. On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp` if preferred.

```bash
docker compose logs --tail=100 backend
docker compose down
```

`docker compose down` retains volumes. **Never use `docker compose down -v` against a database or video volume that contains data you need.** A new machine will have empty volumes; generate/import sample videos or upload one during the demo.

**Known Docker startup issue:** the current backend healthcheck can mark the container unhealthy and block frontend startup. It is not safe to claim clean-machine launch is verified until this issue has been resolved and the full Docker/Playwright check passes.

### Testing and CI evidence

- GitHub Actions: [workflow runs](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions).
- [Latest verified unit tests + coverage on `main` (3 December 2026)](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47220667755): 70 frontend tests, 62 backend tests, all coverage gates met; Docker startup/E2E job failed because backend healthcheck classified the container as unhealthy.
- [Earlier passing full Playwright validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/46753689243); that run validates an **earlier commit**, not the newest version.
- [Testing and test strategy](docs/TESTING.md). For application behavior review, also see [API](docs/API.md) and [Docker](docs/DOCKER.md) documentation.

## Improvements

Optional work is **not** treated as a mandatory delivery blocker.

### Product

| Feature | Done | Comments |
|---|:---:|---|
| Authentication with Google OAuth or similar | ⚠️ | Not demonstrated; do not claim Google OAuth support. |
| Rating videos | ❌ | Not implemented as a separate video rating feature; comment likes are part of MVP. |
| Mobile / responsiveness | ✅ | Responsive UI CSS; confirm on a phone-sized viewport in the demo. |
| Favorite videos | ❌ | Not verified / not claimed. |
| Subscriptions to users | ❌ | Not implemented. |
| Dark mode | ✅ | Dark-themed application UI. |
| Internationalization (i18n) | ❌ | Not implemented. |
| Accessibility (a11y) | ⚠️ | Some semantic markup; no complete accessibility audit verified. |

### Engineering

| Feature | Done | Comments |
|---|:---:|---|
| Code quality tooling (SonarQube, ESLint, etc.) | ✅ | ESLint for frontend, TypeScript compilation, GitHub Actions checks. |
| More than 90% test coverage | ⚠️ | Frontend **lines** 93.29%; not all frontend metrics >90% and no full-stack >90% claim. |
| Static file service (Cloudinary, S3, etc.) | ❌ | Files use persistent local/Docker volume rather than an external static media service. |
| Cache (Redis/Memcached) | ❌ | Not implemented. |
| Design patterns | ⚠️ | Spring MVC/repository and React component patterns are used; no separate pattern deliverable claimed. |
| Documentation (Swagger, JSDoc etc.) | ✅ | Markdown API, Docker, testing and review documentation; Swagger/JSDoc not claimed. |
| Microservices architecture | ❌ | Single Spring Boot backend. |
| Hexagonal architecture | ❌ | Not implemented. |
| Kubernetes | ❌ | Not implemented. |
| Cloud deployment (AWS/Azure/GCP) | ❌ | Not deployed publicly. |

### Agile

| Feature | Done | Comments | Evidence |
|---|:---:|---|---|
| Sprint ceremonies | ⚠️ | Presentations/reviews must be linked by team; not proven by code. | Team records needed |
| Gitflow or similar branching model | ✅ | `main` plus member branches and reviewed PRs; exact Gitflow model differs from tutorial. | [PR #1](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/1), [PR #2](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/2) |
| Project management board | ✅ | GitHub Projects used for sprint work. | [Project board](https://github.com/users/scruztcm/projects/2) — verify current access |
| Confluence or equivalent | ⚠️ | Markdown documentation in repository; not a separate Confluence workspace. | [docs/](docs/) |
| Slack or equivalent team communications | ⚠️ | Team should provide evidence; communication platform not independently verified. | Team records needed |
| Miro diagrams | ❌ | Not verified. | — |
| Figma design mockups | ❌ | Not verified. | — |
| Good backlog with user stories/tasks | ✅ | Stories, acceptance criteria, priorities and task tracking. | [REQUIREMENT.md](REQUIREMENT.md), [Project board](https://github.com/users/scruztcm/projects/2) |

## Final hand-in checks (team action required)

- [ ] Replace the team placeholder with members' full names and institutional emails.
- [ ] Resolve the Docker backend healthcheck/Compose startup failure and confirm a green current E2E run.
- [ ] Demonstrate the `videoGrabber` sample content on a fresh machine, or document the exact import procedure and evidence.
- [ ] Attach the sprint review/demo presentations or links.
- [ ] Rotate the PostgreSQL password previously committed in the shared IDE run configuration, and assess/remediate the exposed Git history; sanitizing the current file alone does not revoke the leaked credential.
- [ ] Review and merge this documentation into `main` through an approved Pull Request before delivery.
