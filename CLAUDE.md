# CLAUDE.md — ProTube

Shared Claude Code configuration for the LSII TecnoCampus project.

@AGENTS.md

The imported AGENTS.md is the common source of truth for architecture, commands, security, testing, Git workflow and the course's AI rules. Read it directly if the import is not available. Do not maintain a separate conflicting description of the application.

## Claude-specific workflow

- Inspect the relevant files, course requirement and approved task prompt before proposing changes. Use focused edits and regression tests; preserve the repository's existing patterns.
- Explain proposed changes and tradeoffs to the student. Never change authentication, production data, history or the delivery branch without authorization.
- Use the actual commands and runtime configuration in AGENTS.md; the production profile is PostgreSQL, the frontend uses React Router and Redux, and Docker serves one browser origin on port 8080.
- If the task prompt or this shared configuration is not team-approved, report that blocker and propose review before implementation. Do not imply that a retrospective record establishes prior approval.
- Mark AI-assisted commits, link the preserved prompt and actual task, and report exact test results and outstanding risks.

**Approval status:** proposed 9 December 2026; team review pending. See AGENTS.md and README.md (Usage of AI).
