# Docker delivery compatibility review — NFR-03 / NFR-02 / NFR-04

Status: retrospective record; team approval and backlog task link are not verified. Do not mark approved without evidence.

## User request
Fix point 2 of the supplied Claude review: honor ENV_PROTUBE_DB_USER, ENV_PROTUBE_DB_PASS and ENV_PROTUBE_STORE_DIR, do not require a separate .env if supplied, mount the existing videoGrabber directory instead of an empty volume, preserve existing data, update documentation and CI, and do not merge to main.

## Validation
Test a disposable external store and non-default user, verify imported JSON metadata and exact MP4/WebP bytes through HTTP, retain existing database and E2E checks. Do not claim a green run until verified.

## Follow-up user instruction
Use the portable Compose default `${ENV_PROTUBE_STORE_DIR:-./store}` rather than a developer-specific absolute path or an empty named volume. Keep the existing named volume accessible by explicit opt-in, document the storage switch, ignore local store content in Git, and validate both default and overridden paths in CI.

## Follow-up: password interpolation regression
The 9 December CI run 48273926458 failed before Docker startup because the nested required legacy POSTGRES_PASSWORD expression was evaluated despite the supplied ENV_PROTUBE_DB_PASS. Make the course password the single required Compose input; document migration of older local .env files without changing existing credentials. Verify the course variables alone resolve for both services and the missing-password case is rejected; keep ./store and the external fixture. User instruction: solve the Docker error. Team approval and task link remain unverified.
