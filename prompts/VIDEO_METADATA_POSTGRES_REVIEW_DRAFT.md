# NFR-01: migrate video metadata into PostgreSQL

**Status:** Pending team review and approval. This record does not claim that approval occurred before the AI-assisted changes.

## User instruction
> haz el punto 3 de momento

This refers to point 3 of the prior code and structure audit: metadata for videos was stored as JSON rather than in the relational PostgreSQL database.

## Implementation scope
- Store ID, title, owner, description, category, and tags in PostgreSQL via JPA.
- Keep existing video and thumbnail files on Docker's persistent volume.
- Import legacy videoGrabber and previously uploaded numbered JSON files, without overwriting newer DB edits and without deleting JSON.
- Preserve API shapes and owner-only video changes, search and creator Studio.
- Add repository and service tests, document upgrade and rollback considerations.

## Team review checklist
- [ ] Review and approve the prompt record and implementation.
- [ ] Attach the related project task and appropriate AI-use attribution to commits/PR.
- [ ] Run backend build and tests with PostgreSQL in Docker.
- [ ] Verify older videos, metadata edits, and persistence across restarts.
- [ ] Confirm PR approval, coverage and CI compliance before merge.

**Review note (9 December 2026):** Historical record; prior team approval has not been verified. See [AI traceability audit](../docs/AI_TRACEABILITY.md) for commit and requirement associations. Do not treat this record as an approved prompt for future use.

Full Docker, E2E and coverage validation passed on 9 December ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)). This does not establish prior prompt approval or verify every manual scenario. Retain the original checklist as historical context.
