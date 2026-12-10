# Final team handoff — 10 December 2026

The professor confirmed the deadline of 11 December 2026 at midnight. The final release is PR #6 from release/final-delivery to main. Team names and institutional addresses are confirmed in DELIVERY.md.

## Evidence

- Develop a3d51ee9b747271632e5fff639df0ba98e2d7c60 includes reviewed and merged PRs #5, #7, #8, #9 and #10.
- The integrated application passed 128 Jest, 112 JUnit and 12 Playwright tests (252 total), frontend line coverage 92.47%, backend line coverage 96.28%. [Validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48659365525).
- Compose builds the React SPA into the Spring Boot JAR and starts only backend and PostgreSQL. App on port 8080. [Docker](DOCKER.md).
- Dependency audit findings remain. Actual team media, live Google consent, past credential rotation, historical sprint evidence and prior AI approvals remain unconfirmed.

## Release steps

1. Review final DELIVERY.md and PR #6; require teammate approval and green mandatory checks for the latest head. Resolve review threads, then squash-merge into main.
2. Verify main contains the release tree, and review its CI. Retain develop and contributor branches. Reconcile release-only documentation with develop through a reviewed PR if needed.
3. Send the repository link and any required secrets privately to the professor by the deadline; no email is claimed sent.

## Safe manual smoke test

Back up existing data. Set the documented course variables and the actual external media folder. When replacing the old deployment, run docker compose down --remove-orphans without -v. Then run docker compose up --build -d and docker compose ps. Open http://localhost:8080; verify actual titles, thumbnails, MP4 playback, login, profile, uploads, comments, analytics and Swagger. Verify persistence after restart. For OAuth, follow [GOOGLE_LOGIN.md](GOOGLE_LOGIN.md). Use disposable data for tests; never commit secrets.
