# Final team handoff — 10 December 2026

The kickoff date was 8 December 2026; the team reports an extension to 11 December 2026. Exact cutoff time is unverified. Distinguish the existing main revision from the tested Alexis revision; integrate via reviewed PRs before the confirmed cutoff.

## Technical evidence

- Main and develop both at 63be745115225f0f55326567387dfebcb24d7ad2 at inspection; both protected by active ruleset 29214479.
- Latest fully validated application revision f1d23b21023f: 117 frontend, 100 backend, 8 E2E (225 tests), including Swagger, pagination, accessibility, responsive checks and VideoGrabber category regression. [Run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48635743489).
- Line coverage 95.06% frontend and 96.67% backend. Additional CI passed. Dependency audit remains red; major upgrades deferred.
- Documentation-only final changes need their own CI check.

## Owner / administrator

- [x] Configure squash-only merging; preserve permanent and contributor branches.
- [x] Activate rules for exact main and develop names; require PR, teammate approval, review of latest push, conversation resolution, required CI checks and Copilot review when supported.
- [ ] Verify checks on the integration PR; see [Gitflow](GITFLOW.md).
- [x] Both branches report protected; active ruleset has no bypass for the current integration.

## Whole team — factual evidence only

- [ ] Confirm official full names and institutional email addresses in DELIVERY.md.
- [ ] Attach actual Sprint 1–4 review/demo links, completed versus planned tasks, impediments, decisions and retrospective outcomes.
- [ ] Verify real board tasks and assignments; link relevant existing tasks to commits/PRs. Do not invent past tasks or approvals.
- [ ] Confirm actual AI configuration/prompt approvals and document unresolved historical gaps honestly; review new changes before use.
- [ ] Confirm contribution and review records with Joan and Martí.
- [ ] Confirm the repository link was emailed by the deadline; confirm the reported extension and cutoff.
- [ ] Agree the integration plan, open reviewed PRs and run required checks before the confirmed cutoff. Do not delete contributor branches prematurely.

## Delivery machine — safe manual smoke test

1. Back up the existing database and sample MP4/JSON/WebP store. Rotate previously exposed database passwords using the documented procedure; do not commit real credentials.
2. Select the authorized revision. Set ENV_PROTUBE_DB_USER, ENV_PROTUBE_DB_PASS and ENV_PROTUBE_STORE_DIR to the existing sample folder, using its current database credentials where applicable.
3. Run docker compose config --quiet, docker compose up --build -d, docker compose ps from the repository root.
4. Open http://localhost:8080; verify actual VideoGrabber titles, thumbnails and MP4 playback; navigate catalog/search pages; check login, creator profile, own uploads, comments and analytics. Use disposable data for mutations.
5. Verify restart persistence without deleting volumes. Open http://localhost:8080/swagger-ui.html on the updated authorized revision.
6. Record exact revision, date, machine and actual results in DELIVERY.md. No manual result is claimed until performed.

## Updated repository settings — 10 December 2026

GitHub now reports both main and develop protected. Active ruleset 29214479 explicitly includes refs/heads/main and refs/heads/develop, restricts deletion/force-push, requires PRs, one approval, last-push approval, stale review dismissal, conversation resolution, squash-only merges, Copilot review and unit-and-coverage/e2e checks. Copilot review on subsequent pushes is disabled; the team can enable it if required. The develop-compatible workflow remains in Alexis; confirm checks on the first authorized integration PR. Repository-wide squash-only merging and automatic deletion of merged branches are configured. No PR or merge performed by this review. See [branch audit](BRANCH_REVIEW.md) and [architecture](ARCHITECTURE.md).
