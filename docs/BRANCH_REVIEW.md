# Independent branch audit — 10 December 2026

Read-only comparison against Alexis 065734a7bcf6dec40c1f027a3f1a4bf1de44e13c before this review.

| Branch | Head | Unique commits vs Alexis | Alexis-only commits |
|---|---|---:|---:|
| Joan | fd418cba002c8fe6898f690081eb1719d6e9e35a | 17 | 349 |
| Marti | f44f2dad3c4f2efd3950634e0a8f3b791a9d1e23 | 28 | 351 |
| main / develop | 63be745115225f0f55326567387dfebcb24d7ad2 | 1 | 55 |

Divergence counts are ancestry comparisons, not individual contribution scores. [Joan comparison](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/compare/Alexis...Joan) · [Marti comparison](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/compare/Alexis...Marti) · [main comparison](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/compare/Alexis...main).

## Joan

- JDBC-backed catalog and single video endpoint GET /api/videos/{id}, integer ID and earlier DTO/media paths. Alexis has catalog/playback/database metadata, but its API has no dedicated GET-by-ID; its watch page finds the video in the catalog. A targeted detail API is a possible future optimization, not a missing MVP capability.
- Existing frontend detail page and catalog overlap with tested Alexis flows. Do not copy their older numeric-ID contracts into the string-ID application.
- Branch tracks a local environment file and video media. Do not merge those files or expose their contents.
- Actual videos/0.json has meta.categories = ["Music"], rather than singular category. Alexis ignored that field. Preserve first nonblank textual category during new imports; retain existing PostgreSQL edits. Regression test added. Already-imported records intentionally not overwritten.

## Martí

- Valuable alternative architecture: domain models, ports, use cases, inbound/outbound adapters, repositories and exception handlers. Alexis is layered MVC/service/JPA, not hexagonal.
- Alternative authentication uses JSON login, JWT Bearer token and sessionStorage; Alexis uses form login, HttpOnly cookie and CSRF. Do not combine without an explicit redesign. Both approaches have tradeoffs; storage of a readable Bearer token increases exposure to script injection.
- Search, upload, comments, profiles, likes and metadata overlap functionally, but DTOs, numeric IDs, schema and authentication differ. Martí's search also considers author name; Alexis search considers title, description, tags and category. No blind replacement.
- Generated H2 file and alternative Compose schema must not be copied to the production revision.

## Decision

Keep Alexis intact. Review the genuinely distinct architectural work with the team; credit it accurately, not as integrated features. This targeted review did not execute either older branch or review every exclusive commit. No PR, cherry-pick, branch deletion or history rewrite. Integration requires actual team review and compliance with the team-reported extension to 11 December (cutoff unverified).
