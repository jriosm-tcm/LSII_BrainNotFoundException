# NFR-02 / NFR-04 / NFR-05 — automated tests, E2E and CI

**Status:** Pending team review/approval; this record does not claim that prior approval was obtained.

## User instructions preserved
> que me propones para arreglar esto: **1. Las pruebas actuales no cubren suficientemente el proyecto**

> vale hazlo, si eso lo pide el profesor

## Implementation scope

- Replace a placeholder test with actual UI behavior tests (video routing, missing routes, login).
- Add UI tests for public profiles, profile editing, creator Studio, comments, and search.
- Verify API clients send authenticated and unauthenticated requests correctly.
- Add backend JUnit tests for registration, upload, metadata, persistence and authorization.
- Add Playwright tests for the MVP golden path on **a disposable Compose stack**.
- Configure CI to build, lint, test, gate coverage above 50%, run E2E, and publish failure artifacts.

## Team actions needed

- [ ] Review and approve the prompt record and source changes.
- [ ] Link tests/CI code changes to a GitHub Projects task.
- [ ] Run GitHub Actions on `Alexis` and fix failures; retain reports.
- [ ] Verify >50% line coverage and successful E2E runs; avoid claims before results.
- [ ] Open a PR, request another member's approval and resolve Copilot comments before merging.

**Review note (9 December 2026):** Historical record; prior team approval has not been verified. See [AI traceability audit](../docs/AI_TRACEABILITY.md) for commit and requirement associations. Do not treat this record as an approved prompt for future use.

Full Docker, E2E and coverage validation passed on 9 December ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)). This does not establish prior prompt approval or verify every manual scenario. Retain the original checklist as historical context.
