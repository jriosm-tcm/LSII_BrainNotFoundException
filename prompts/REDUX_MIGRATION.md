# React + Redux implementation — 8 December 2026

## Source requirement
The course kickoff specifies **React + Redux** for the frontend (Week 1, technology stack). The project previously used React Context alone for cross-page state.

## User request
"Y lo del redux hazlo si lo pide" (add Redux if required by the professor), while continuing work only in the `Alexis` branch, preserving existing ProTube features and tests, without modifying `main` or creating a PR.

## Engineering approach and prompt context
1. Add actual `redux` and `react-redux` runtime dependencies with a consistent `package-lock.json` for `npm ci`.
2. Introduce a typed Redux reducer and store to manage **cross-page search query and selected video**.
3. Keep the existing `useVideoState` interface used by navigation/search components to minimize behavior changes. Back the shared fields with typed `useSelector`/`useDispatch` and initialize the search query from the URL.
4. Keep `File` objects for unfinished MP4 and WebP uploads **outside Redux** in React state: file handles are not serializable.
5. Keep server-side authentication in HttpOnly cookies and the existing authentication provider. Do not copy tokens or passwords into Redux.
6. Add automated tests of Redux behavior, URL initialization and file draft isolation, and verify frontend CI + Docker E2E on the new commit.
7. Document the architectural choice so the team can explain it during individual assessment.

## Review and caveats
- This is a lightweight Redux integration for genuinely shared UI state; it is not a full migration of every transient component state.
- The backend, PostgreSQL, video storage, routes, and authentication are deliberately unchanged.
- The team must review/approve this prompt and associated change according to the course AI traceability rules before a PR is merged into `main`.

**Review note (9 December 2026):** Historical record; prior team approval has not been verified. See [AI traceability audit](../docs/AI_TRACEABILITY.md) for commit and requirement associations. Do not treat this record as an approved prompt for future use. Redux implementation commits also cite CODE_REVIEW_HARDENING.md; the audit records this without changing their messages.
