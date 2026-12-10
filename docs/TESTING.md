# ProTube — test strategy, execution, and evidence (NFR-02 / NFR-04 / NFR-05)

Source requirements: `REQUIREMENT.md` and `README.md`. These require automatic end-to-end testing, CI on changes, and **more than 50% coverage**. They also require PR approval and AI prompt traceability.

## Levels of testing

- **Backend JUnit 5 + Mockito + JPA tests:** registration, duplicate handling, legacy JSON import into PostgreSQL, metadata persistence and ownership restrictions, validation, search, upload, thumbnail.
- **Frontend Jest + React Testing Library:** video catalog navigation, private-route login, missing videos, creator profiles, editing profiles and Studio metadata, comments/replies/likes, API client contracts and video search.
- **Playwright Chromium:** real browser flow of registration, upload, playback availability, search, commenting, replies, public video route, duplicate registration, anonymous upload rejection, and cross-user forbidden edits. Test data uses random account identifiers.

## Local unit tests

From repository root:

```bash
cd frontend
npm ci
npm run build
npm run lint
npm test -- --ci --runInBand
cd ../backend
mvn -B -Pdev clean verify
```

Jest report: `frontend/coverage/index.html`; JaCoCo report: `backend/target/site/jacoco/index.html`. The frontend gates currently enforce **73% statements, 60% branches, 62% functions and 75% lines**, all above the professor's 50% minimum. The backend JaCoCo gate also enforces over 50%. The last verified `main` frontend result from 4 December 2026 was 79.80% statements, 64.67% branches, 74.79% functions and 83.08% lines; 70 Jest and 66 JUnit tests passed. These historical figures must be refreshed whenever new code lands. The frontend exclusion list covers demonstration-only components and test bootstrap, not the application pages.

Do not infer that the threshold was reached until reports from a real CI run or local run show it.

## Playwright: run ONLY on a disposable test environment

**Warning: Playwright creates real accounts, uploads real MP4 files and posts comments. Do not run it against an existing ProTube instance with personal or project data.**

CI provisions a fresh Docker Compose database and an isolated external video directory on an ephemeral GitHub-hosted runner. It verifies the default ./store bind mount, then uses the course variables to override the directory and checks a numbered videoGrabber-style fixture through the API and media routes. The Playwright configuration refuses to run unless `E2E_ALLOW_WRITE=1` is explicitly supplied.

For a separate disposable instance at port 8080 with new volumes and Docker running, never use your real video directory:

```bash
export ENV_PROTUBE_DB_USER=protube_e2e
export ENV_PROTUBE_DB_PASS=local-disposable-test-only
export ENV_PROTUBE_STORE_DIR="$(mktemp -d)"
docker compose -p protube-e2e -f docker-compose.yml up --build -d
cd e2e
npm install
npx playwright install chromium
# ffmpeg with libx264 is also required to create the 1-second test MP4
E2E_ALLOW_WRITE=1 E2E_BASE_URL=http://127.0.0.1:8080 npm test
```

On Windows PowerShell, set environment variables with `$env:E2E_ALLOW_WRITE='1'` and `$env:E2E_BASE_URL='http://127.0.0.1:8080'` before `npm test`. Set `$env:ENV_PROTUBE_STORE_DIR` to a new empty directory and set disposable DB credentials first. Use a separate Compose project and fresh volumes, e.g. `docker compose -p protube-e2e -f docker-compose.yml up --build -d`; do **not** run the test suite against the regular `protube` database even if the script accepts the URL. Make sure that only the disposable stack binds port 8080.

Playwright creates `e2e/test-results/` and optionally `e2e/playwright-report/`. CI uploads traces and screenshots on failure.

## CI configuration

On the proposed Gitflow configuration in Alexis, `.github/workflows/main.yml` runs on PRs into `main`/`develop` and on pushes to `main`/`develop`/`Alexis`. The additional CI workflow also includes develop pushes. These changes are not yet integrated into main or develop:

1. Reject tracked local databases, private environment files and local video files; then build TypeScript/Vite, lint and run Jest with its coverage gate.
2. Run `mvn -B -Pdev clean verify` and check JaCoCo coverage.
3. Build and launch the full disposable Docker Compose application at `http://127.0.0.1:8080`.
4. Run browser E2E tests in Chromium, collect artifacts and inspect logs on failure.

**Required before merging:** all jobs green, PR reviewed by another team member, Copilot comments resolved, and prompts/related task documented as required by the course. A green build does not replace manual review.

## Current status

The latest **previously verified** `main` jobs passed on 4 December 2026: [unit/coverage and Playwright E2E](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/47389861540). The `Alexis` branch was also green on 8 December before the latest comment-like work: [validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48173378983). The comment-like UI fix adds an authenticated `GET /videos/{id}/comments/likes/mine` bulk query with backend and frontend tests. The Docker/credential fix on `Alexis` passed full validation on 9 December: [CI and E2E](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48274893676). The subsequent repository-hygiene commit also passed full validation on 9 December ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)). **Check the newest GitHub Actions run on the current HEAD before calling it green.**

## Latest audited Alexis validation — 9 December 2026

Revision 684813fafe628f9e1258c8c19e58fdced4562852: [full validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48284301481) and [additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48284301513) passed. Logs show 13/13 Jest suites (76/76 tests), 70/70 JUnit tests with no failures/errors/skips, 2/2 Playwright scenarios, passing coverage gates, tracked-file guard, build/lint, external-store import/media byte verification and database restart persistence. The exact current percentages must be read from the coverage artifacts; historical main percentages are not substituted. This is post-deadline Alexis evidence, not the official main submission.

## Latest audited Alexis validation — 10 December 2026

Revision 2887a7ee10d0cdc7e7c10cac40718d67ddee676d: [full functional validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48540964700) and [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48540964560) passed. 104 Jest, 99 JUnit and 3 Playwright tests (206 total). Frontend lines 94.91%, statements 91.69%, functions 89.14%, branches 79.09%; backend lines 96.64%, instructions 97.19%, branches 86.72%. JaCoCo and Jest gates unchanged. Swagger JSON and browser UI, real external fixture bytes and PostgreSQL restart persistence verified. The independent [dependency security audit](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48540964619) reports findings and remains red; functional CI success is not a clean dependency scan. All of these are post-deadline Alexis results; see DELIVERY.md for current scope and outstanding acceptance checks.

## Catalog pagination (US-04 / US-08)

The catalog and ranked search results are paginated in the browser in groups of 12. Existing `/api/videos` and `/api/videos/search` array responses remain unchanged; this limits rendered cards and lazy image loads, not the initial metadata payload. `?page=2` persists across refresh and browser history, a new header search clears `page`, and malformed or out-of-range values are safely bounded to available pages. Jest covers all 25 fixture items across three pages, search reset, malformed/out-of-range values, empty/single-page catalogs and a bounded page button window. The new Playwright case intercepts catalog responses with deterministic 25/13-video fixtures to verify routing, reload, history, search and mobile navigation; existing MVP E2E continues to exercise the actual backend. See [pagination revision validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543269324); do not claim new tests passed until the run reports success.

Pagination validation passed in [CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543269324): 115 Jest, 99 JUnit and 4 Chromium scenarios; frontend line coverage 95.03%, backend 96.64%. Accessibility changes add targeted keyboard, landmark, mobile-name, reduced-motion and form-description checks, plus an analytics-table test. The accessibility revision requires its own CI validation; no complete WCAG audit is claimed.

## Accessibility and responsive follow-up — 10 December 2026

[Accessibility validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48543938895): 116 Jest, 99 JUnit, 6 Chromium cases passed, including both accessibility cases and catalog pagination. [Subsequent revision](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48544135516): 117 Jest and 99 JUnit passed, frontend line coverage 95.06%, backend 96.64%; E2E Docker setup failed downloading the Maven parent due to HTTP 429, so no browser results for that run. New responsive tests exercise public and authenticated routes at widths 320/768/1440 using the disposable stack. They check document-level horizontal overflow, not full visual quality or all populated private states. Latest new revision requires validation.

## Final application validation — 10 December 2026

[f1d23b21023f](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f1d23b21023fcd32ea301a4bb9db3bb5cde184ad) passed [full validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489) and [additional CI](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743463): 117 Jest, 100 JUnit, 8 Playwright (225 total). Frontend line coverage 95.06%; backend lines 96.67%, instructions 97.21%, branches 86.61%. Responsive and VideoGrabber category regression checks passed. Independent dependency audit remains red. The original kickoff date was 8 December; the team reports extension to 11 December, exact cutoff unverified. All evidence is for the named revision.
