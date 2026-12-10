# AI prompt traceability audit — 9 December 2026

**Snapshot:** Alexis at [2fde0bd7150f](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/2fde0bd7150ff6e1e428883f81a3edc00b23f579), before this audit. Includes all 326 commits reachable from that revision (including merged history), not a count of contributions by author. The 186 AI-marked commits were identified by explicit AI-assisted / [AI:...] markers in commit messages. Unmarked commits cannot be classified by this method. No claim is made that every use of AI was identified.

## Results

| Check | Count |
|---|---:|
| Commits examined | 326 |
| Explicit AI markers | 186 |
| AI-marked commits containing a prompts/ file path | 144 |
| AI-marked commits without an explicit prompts/ file path | 42 |
| AI-marked commits containing an explicit US-xx or NFR-xx requirement label | 41 |
| AI-marked commits containing a recognizable GitHub issue/project URL | 0 |

A requirement label is not necessarily a backlog task. The issue search returned no issues; actual GitHub Projects item identifiers and team approvals were not verified. A path in a commit message does not establish that the referenced prompt existed or was approved before that commit. The course requires both prior approval and the actual prompt and task reference.

## Existing prompt records

All eleven records below are historical or proposed; no prior team approval is evidenced by this audit. Requirement IDs refer to [REQUIREMENT.md](../REQUIREMENT.md). Scope-based associations are review aids, not proof of the original prompt or backlog item.

| Prompt | Relevant requirements | Direct references in marked commit messages | Example / scope |
|---|---|---:|---|
| [AI_CONFIG_REVIEW_DRAFT.md](../prompts/AI_CONFIG_REVIEW_DRAFT.md) | NFR-06, NFR-07 | 1 | Configuration revision; [2fde0bd7150f](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/2fde0bd7150ff6e1e428883f81a3edc00b23f579) |
| [CODE_REVIEW_HARDENING.md](../prompts/CODE_REVIEW_HARDENING.md) | US-01–11 / NFR-04, NFR-05 | 48 | Security, UI, data hygiene; also referenced by Redux code commits; [cf61544d2c31](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/cf61544d2c31fb6460a82fb931c722e86de530e0) |
| [DOCKER_DELIVERY_REVIEW_DRAFT.md](../prompts/DOCKER_DELIVERY_REVIEW_DRAFT.md) | US-04 / NFR-01–04 | 4 | Docker and sample-store compatibility; [6ed1a124b060](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/6ed1a124b060d45db4110d5e73e8c5a5f5902bd4) |
| [REDUX_MIGRATION.md](../prompts/REDUX_MIGRATION.md) | Course frontend stack; US-04, US-05, US-08 | 3 | Redux migration; several implementation commits cite CODE_REVIEW_HARDENING instead; [f479b72e6f46](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f479b72e6f46c9951f9a08e7981a4b071d29d1fa) |
| [TESTS_CI_REVIEW_DRAFT.md](../prompts/TESTS_CI_REVIEW_DRAFT.md) | NFR-02, NFR-04, NFR-05; MVP regression tests | 88 | Tests, CI and some hardening changes; [1daef147674a](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/1daef147674a0f238424abc90ae78d8c37c365f5) |
| [PRIORITY4_UX_REVIEW_DRAFT.md](../prompts/PRIORITY4_UX_REVIEW_DRAFT.md) | US-03, US-05, US-09, US-10 | 0 | Scope-based requirement mapping; exact original commit/prompt association not confirmed |
| [US07_METADATA_REVIEW_DRAFT.md](../prompts/US07_METADATA_REVIEW_DRAFT.md) | US-07; US-06, US-08 | 0 | Scope-based mapping; exact original association not confirmed |
| [VIDEO_METADATA_POSTGRES_REVIEW_DRAFT.md](../prompts/VIDEO_METADATA_POSTGRES_REVIEW_DRAFT.md) | NFR-01, US-07 | 0 | Related commit has matching subject, not a direct prompt reference; [9bcb4308b53e](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/9bcb4308b53ea3e8f4eb8af287efc53c6a5fb175) |
| [sprint-4-auth-upload.md](../prompts/sprint-4-auth-upload.md) | US-01, US-02, US-06 | 0 | Related sprint label in commit, not direct file link; [f472646d9238](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f472646d92383f944041aa801e0e565de5f51676) |
| [sprint-5-catchup.md](../prompts/sprint-5-catchup.md) | US-03, US-07, US-09 | 0 | Related sprint label in commit, not direct file link; [d8a1042bd1ba](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/d8a1042bd1ba554b4ee20ff62bd62a073a72c9f7) |
| [sprint-6-completion.md](../prompts/sprint-6-completion.md) | US-10, US-11, NFR-01–04 | 0 | Related documentation commit; exact original association not confirmed; [9e8da5f6d9ba](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/9e8da5f6d9baf56896c600baace0ca4642447f20) |

## AI-marked commits missing a direct file path (42)

These are historical gaps, not edits to past commit messages. The scope suggestions below require human confirmation. The original October prompt text is not established by this repository snapshot; do not reconstruct it and present it as a literal prompt. Search the original chat records or team documentation to recover it if possible.

| Commit | Original subject | Possible association for review |
|---|---|---|
| [61956ceb151c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/61956ceb151c3dfc4e5c38b5434f8a2c74761729) | refactor(backend): extract ProfileService.java [AI-assisted] | November refactor/auth test; exact prompt not established |
| [e2286dbdaf54](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/e2286dbdaf54a9322478f500b198ca00d176d79a) | refactor(backend): extract AuthService.java [AI-assisted] | November refactor/auth test; exact prompt not established |
| [9c2233d61b6c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/9c2233d61b6c7efab3d46e2b1cdf93a8a67205e0) | refactor(frontend): centralize profile.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [8f8f7e05c607](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/8f8f7e05c607353758cf2aeeacf53dbdb32ee1d1) | refactor(frontend): centralize comments.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [91a70e798566](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/91a70e798566284e1672db0509eb209873e07048) | refactor(frontend): centralize videos.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [6040a4136921](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/6040a4136921002fac52d3717157d6999239d1ad) | refactor(frontend): centralize auth.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [84162d33b732](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/84162d33b732ad9148b2f08bdc309c0f5368eb5a) | refactor(frontend): centralize client.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [9af069d30997](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/9af069d3099771c83e013718a9a78e69be0fd80a) | refactor(frontend): centralize index.ts [AI-assisted] | November refactor/auth test; exact prompt not established |
| [a201534d2455](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a201534d245503eb8e09d9063c4d3b20747f3f8e) | test(auth): cover registration, valid login and invalid password [AI-assisted] | November refactor/auth test; exact prompt not established |
| [773a7eda81af](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/773a7eda81af72f33b76a7c1675726a2c9e5f616) | fix(sprint-5): require authentication for private profile endpoint [AI-assisted] | sprint-5-catchup.md (scope) |
| [d8a1042bd1ba](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/d8a1042bd1ba554b4ee20ff62bd62a073a72c9f7) | feat(sprint-5): secure comment and profile updates [AI-assisted; US-03/09] | sprint-5-catchup.md (scope) |
| [fba7ada50544](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/fba7ada505448a72d74541342a22cf8b49608844) | feat(sprint-5): persist user profile fields [AI-assisted; US-03] | sprint-5-catchup.md (scope) |
| [5c3fdd8bb4be](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/5c3fdd8bb4bea57ae2e105079c10091b71a4eb77) | feat(sprint-5): controller/ProfileController.java [AI-assisted; US-03/09] | sprint-5-catchup.md (scope) |
| [1fa72df1dc25](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/1fa72df1dc25867188af4e8b954bed21b719b9ed) | feat(sprint-5): controller/CommentsController.java [AI-assisted; US-03/09] | sprint-5-catchup.md (scope) |
| [e6e42fd437a7](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/e6e42fd437a723afb71f739e4cb0d0c6de7a4883) | feat(sprint-5): comments/VideoCommentRepository.java [AI-assisted; US-03/09] | sprint-5-catchup.md (scope) |
| [c4d3a9c1d741](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/c4d3a9c1d741e7e5297e63afa7eed2359459e128) | feat(sprint-5): comments/VideoComment.java [AI-assisted; US-03/09] | sprint-5-catchup.md (scope) |
| [e9f5669b5974](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/e9f5669b5974a0e552ded7f69d3da4c174912fc9) | style(sprint-4): style account and upload forms [AI-assisted; US-01/02/06] | sprint-4-auth-upload.md (scope) |
| [669e90b8d812](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/669e90b8d8121b17e6926199b1bc160638eb4ef3) | docs(sprint-4): preserve AI request and review checklist [AI-assisted; NFR-07] | sprint-4-auth-upload.md (scope) |
| [0ae40a7f652d](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/0ae40a7f652dab75ea58d7a3543614e6da32b283) | test(sprint-4): controller/AuthControllerTest.java [AI-assisted; US-01/08] | sprint-4-auth-upload.md (scope) |
| [c1a04f69d400](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/c1a04f69d400d9a7590a5cfcf490958f539e347a) | test(sprint-4): services/VideoServiceSearchTest.java [AI-assisted; US-01/08] | sprint-4-auth-upload.md (scope) |
| [a1174de0008c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a1174de0008cf5a814cedcb993272ee66fcb9307) | feat(sprint-4): registration login and upload UI [AI-assisted; US-01/02/06] | sprint-4-auth-upload.md (scope) |
| [c7923c9291b4](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/c7923c9291b462dd24bf56b3e0235ab770da8a09) | feat(sprint-4): authenticated video upload endpoint [AI-assisted; US-06] | sprint-4-auth-upload.md (scope) |
| [b18d6bcde270](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/b18d6bcde27051de8f1e8c3f0d9f71ca4e59f708) | feat(sprint-4): validate and store uploaded MP4 and metadata [AI-assisted; US-06] | sprint-4-auth-upload.md (scope) |
| [f472646d9238](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f472646d92383f944041aa801e0e565de5f51676) | feat(sprint-4): controller/AuthController.java [AI-assisted; US-01/02; prompt: implement Sprint 4] | sprint-4-auth-upload.md (scope) |
| [6acfa83bcf96](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/6acfa83bcf96e2c7a5a88362dcad552fb8ba113b) | feat(sprint-4): configuration/SecurityConfig.java [AI-assisted; US-01/02; prompt: implement Sprint 4] | sprint-4-auth-upload.md (scope) |
| [5bb19d0d3f68](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/5bb19d0d3f68919d4091358004fa0dde9b8fc951) | feat(sprint-4): users/UserRepository.java [AI-assisted; US-01/02; prompt: implement Sprint 4] | sprint-4-auth-upload.md (scope) |
| [39c97f6ca30c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/39c97f6ca30c05ca33c127e92a40e35a229f73b9) | feat(sprint-4): users/AppUser.java [AI-assisted; US-01/02; prompt: implement Sprint 4] | sprint-4-auth-upload.md (scope) |
| [d88809f9cd4c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/d88809f9cd4c57084ff8ad7ff50a76545565df83) | build(sprint-4): add security and validation dependencies [AI-assisted; US-01/02/06] | sprint-4-auth-upload.md (scope) |
| [e8610c49e213](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/e8610c49e2133fa8b31164763ccc8b113596f87d) | refactor(sprint-3): remove browser-side search filtering [AI-assisted; US-08; prompt: implement backend search requirement] | Earlier catalog/search work; original prompt missing |
| [563d2597f253](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/563d2597f253c63a9fb9a29b6302a16cc67cede5) | feat(sprint-3): fetch search results from API [AI-assisted; US-08; prompt: implement backend search requirement] | Earlier catalog/search work; original prompt missing |
| [a029908ca49c](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a029908ca49c5cdb3ee55bf56272893a8551b285) | feat(sprint-3): expose video search endpoint [AI-assisted; US-08; prompt: implement backend search requirement] | Earlier catalog/search work; original prompt missing |
| [2f32b93ef70d](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/2f32b93ef70d9771645390a9429cba91dba17bac) | feat(sprint-3): search videos in backend service [AI-assisted; US-08; prompt: implement backend search requirement] | Earlier catalog/search work; original prompt missing |
| [55dd3ffac879](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/55dd3ffac879bb88f7f582c82d806b91c3af1c1d) | feat(sprint-3): add ranked catalogue search and media error states [AI-assisted; task US-08/US-05; prompt: sprint 2/3 implementation request] | Earlier catalog/search work; original prompt missing |
| [79811bcb8b91](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/79811bcb8b918ad55fbf28ccab537fa7d743892b) | style(sprint-2): improve video catalogue readability [AI-assisted; task US-04; prompt: sprint 2/3 implementation request] | Earlier catalog/search work; original prompt missing |
| [f5b33f8a0c4e](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/f5b33f8a0c4ee3512df556e4f38f8a9eca991c30) | fix(media): serve local video files using valid file URI [AI-assisted] | Initial setup/catalog; original prompt missing |
| [71f04471f6b1](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/71f04471f6b1a2c30427556849122e0e167ac9b3) | style(frontend): responsive video catalog [AI-assisted] | Initial setup/catalog; original prompt missing |
| [a6b1fc585589](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/a6b1fc5855896df0ca75829f71322800c44c1d8c) | feat(frontend): show video cards and HTML5 player [AI-assisted] | Initial setup/catalog; original prompt missing |
| [22fe7972c891](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/22fe7972c891c4a0008b4c109ec636d3619bc1c6) | feat(frontend): type structured video responses [AI-assisted] | Initial setup/catalog; original prompt missing |
| [db009afccad5](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/db009afccad56a5e565724a2b6f2db0ec979945c) | feat(videos): expose structured video catalog [AI-assisted] | Initial setup/catalog; original prompt missing |
| [0f4c899f5a01](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/0f4c899f5a01329f9a46b228921057b0a9dde907) | feat(videos): load actual MP4 metadata from configured store [AI-assisted] | Initial setup/catalog; original prompt missing |
| [76d5a055e8ec](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/76d5a055e8ec3aa2906da12034eb8f2251f9bb58) | fix(config): activate production PostgreSQL settings [AI-assisted] | Initial setup/catalog; original prompt missing |
| [3116c59f2822](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/commit/3116c59f2822beb0c3f11333c12c2a67350c2628) | fix(video-grabber): portable tool paths [AI-assisted] | Initial setup/catalog; original prompt missing |

## Review before adopting any prompt

- Confirm actual team approval dates and reviewers from existing evidence; never backdate or invent approval. Review now may authorize future use, but cannot prove prior approval.
- Link the real GitHub Projects task or issue to each change, distinguishing requirements from task identifiers. Preserve the existing commits; add traceability evidence in documentation or PR descriptions rather than rewriting the shared history.
- Recover missing original prompts where possible. If unavailable, explicitly record the gap. A retrospective scope summary does not replace the original prompt.
- Use the common configuration in [AGENTS.md](../AGENTS.md) and [CLAUDE.md](../CLAUDE.md) only after team approval. For future AI work use the [template](../prompts/TEMPLATE.md), an approved prompt and a real task; identify AI use in commit messages.
- Historical sprint 4/5/6 labels are preserved as written; they are not evidence of additional official sprint ceremonies or changes to the course calendar.
- Last known full code/security validation passed on 9 December ([run](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48276440791)); the audit itself is documentation, not proof of approval or of submission on time.
