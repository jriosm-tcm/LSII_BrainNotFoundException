# AI-assisted review and hardening — December 2026

## User request
Review the current ProTube MVP after an external code review and fix the verified issues directly in the `Alexis` branch, preserving existing data and main user flows. The review highlighted: jsdom TextEncoder failures, search pushState duplication, lost Basic-auth session on reload, publicly exposed emails, arbitrary avatar URLs, inflated view counts, concurrent like races, wildcard CORS, O(n) catalog lookups to check a video's existence, N+1 like requests, unrestricted reply nesting, controller-heavy business logic, oversized App.tsx, leftover starter code, Prettier warnings, and weak coverage gates.

## Scope of changes
Implement targeted patches and regression tests for the actionable security/privacy/performance defects. Never persist a Basic auth password or header in browser storage, never remove production data volumes, and never merge the team's branch without their review. Re-run GitHub Actions and document unresolved architectural issues transparently.

## AI code review checklist
- Avoid leaking login email on public API responses.
- Keep a stable public creator identity independent of email.
- Validate uploads rather than accepting arbitrary external avatar references.
- Use indexed metadata checks, bulk likes counts and database locking on concurrent toggles.
- Limit repeated view counting without claiming distributed bot resistance.
- Add behavior-focused unit/integration/E2E tests.
- Observe the user’s teacher-mandated >50% coverage requirement and preserve real CI gates.
- Document intentional limitations of stateless HTTP Basic and in-memory view rate limiting.

This prompt is a retrospective traceability record of the user-supplied review and associated implementation. Review it with the team before merging.

## Follow-up — repository data hygiene (9 December)
User instruction: proceed with the next outstanding issue after Docker and E2E validation. Remove the tracked generated H2 database from Alexis only; exclude local databases, environment files and store content, sanitize shared IntelliJ configuration, add a tracked-file regression guard, and document verified CI evidence and credential rotation/history remediation. Do not delete PostgreSQL volumes, rewrite shared history, expose the historical password, or merge to main. Team review/approval and the backlog task link are not independently verified.

**Review note (9 December 2026):** Historical record; prior team approval has not been verified. See [AI traceability audit](../docs/AI_TRACEABILITY.md) for commit and requirement associations. Do not treat this record as an approved prompt for future use. The historical reference to stateless HTTP Basic is not the current authentication design; see AGENTS.md and docs/API.md.

## Follow-up — targeted high-impact improvements
User instruction: “vale, haz los alto”. Review the current branch; optimize owner filtering and batch creator identity resolution without exposing emails; move library operations to a transactional service and lock the video row before toggling saved items; prevent stale search responses; extract recommendation ranking and add regression tests. Address the observed HTTP 429 Maven Central failure with a bounded Docker build retry/cache, without ignoring test failures. Compare teammates' branches but do not merge. No prior team prompt approval or real backlog item link is established. This note is retrospective.

## Follow-up — comments and analytics services
User instruction: “vamos”, referring to extracting comments and statistics business logic and improving coverage. Preserve routes, HTTP codes and JSON shape, move transaction ownership into CommentService, extract VideoStatsService with deterministic time sources and bounded eviction, and add tests for edge cases. Keep single-instance cooldown limitations explicit. No history changes, merges, fake approvals or changed coverage exclusions. Prior team approval and actual backlog task remain unverified.

## Follow-up — frontend coverage
User instruction: “vale, vamos”, referring to improving real frontend coverage toward 90%. Add behavior tests for thumbnail generation, saved lists, Creator Studio errors and updates; surface real failed Studio requests instead of misleading empty/loading states. Preserve existing coverage scope and thresholds, and print per-file coverage in CI to guide subsequent work. Browser decoder/canvas operations are simulated for unit tests; do not claim real codec validation or measured 90% without a successful report. Prior team approval and actual backlog task remain unverified.

Frontend coverage continuation: add upload/thumbnail tests for generation, invalid size/type, successful publish, partial thumbnail failure without duplicate video upload, decoder failure/retry and server rejection retaining draft. Preserve Redux/file-state boundaries and existing coverage thresholds.

## Follow-up — Java coverage
User instruction: “vale”, referring to improving backend coverage. Add deterministic tests for video metadata, imports, file cleanup on DB failure, avatar replacement, error statuses and privacy. Fix the frontend preview test's asynchronous assertion; report JaCoCo counters in CI without changing gates. Do not equate failed-run coverage with a passing validation. Prior team approval and actual task association remain unverified.

## Follow-up — Swagger / OpenAPI
User instruction: “haz el swagger”. Configure existing springdoc 2.6.0 to document application API paths, meaningful schemas/statuses, multipart and actual filter-based login/logout, cookie session and CSRF. Do not disable CSRF or change authentication, expose private data, or invent OAuth/JWT. Add MockMvc spec and Playwright UI checks; document local same-origin use. Prior team approval and actual task association remain unverified.

## Follow-up — dependency security review
User instruction: “vale vamos a continuar mientras”, referring to dependency vulnerability auditing while the administrator configures GitHub. Repair the observed Swagger compilation error; add independent Maven and npm dependency scans with reports, distinguish failures from findings, do not add repository secrets or disable protections, and avoid blind dependency upgrades. Maven test dependencies and container images require separate review. Team approval and actual task association remain unverified.

Audit remediation: record measured scanner findings and update the explicitly affected PostgreSQL JDBC driver to verified 42.7.15 security release. Do not change PostgreSQL server, schema, volume or credentials. Verify with CI before claiming remediation complete; other findings remain open.

## Follow-up — targeted npm security updates
User instruction: “VALE SEGUIMOS”. Resolve exact Axios 1.22.0 and Vite 7.3.8 using npm itself in a read-only candidate workflow, with lockfile and tests; no force upgrades or invented integrity hashes. Review the resolved candidate before integrating it into Alexis. Assess Spring Boot compatibility and lifecycle separately. Prior team approval and actual task association remain unverified.

Candidate validation passed; integrate the npm-generated manifest and all lockfile changes, remove the temporary fixed-version workflow, and record actual audit results. Do not claim a supported Spring migration or a fully clean security report.

## Follow-up — critical npm transitive dependencies
User instruction: “VALE”, referring to remaining cross-spawn and handlebars critical findings. Resolve published compatible versions with npm update/audit fix without --force, preserve major versions and tests, audit full and production dependency trees. Use a read-only candidate workflow before integrating the generated lockfile. Do not claim vulnerabilities resolved unless the scanner confirms it.

## Follow-up — delivery evidence refresh
User instruction: “vale pues vamos a otra cosa”, after choosing to defer major dependency work. Reconcile DELIVERY.md and TESTING.md with actual 10 December functional CI logs; distinguish line coverage from other metrics, official main from post-deadline Alexis, implemented features from unverified ceremony evidence, and actual security baseline from an unmerged candidate. Check US/NFR acceptance gaps without inventing team approvals, emails, historical tasks or evidence. No main/develop changes or merges. Prior team approval and actual task association remain unverified.

## Follow-up — catalog pagination (US-04)
User instruction: “pues haz la paginacion”. Implement client-side pagination of 12 results at a time for the catalog and server-ranked search results, with URL page parameter, safe page clamping, keyboard controls, reset on new search and responsive styles. Keep existing API response contracts, Redux search and detail/library consumers. Add tests for multi-page navigation, reload, search reset, malformed pages and mobile browser navigation using a deterministic intercepted catalog response. Do not claim server-side database pagination or network payload reduction. Prior team approval and actual task association remain unverified.

## Follow-up — accessibility (a11y)
User instruction: “vale siguiente punto”, referring to accessibility. Add skip navigation, meaningful main/navigation landmarks, accessible names preserved on narrow viewports, keyboard focus indication, stronger muted-text contrast, reduced-motion CSS, registration instructions, video player name, comment heading hierarchy and accessible tabular analytics. Add Jest and browser keyboard/mobile checks; no claim of WCAG certification, captions or full assistive technology audit. Keep API and dependencies unchanged. Prior team approval and actual task association remain unverified.

## Follow-up — final handoff and responsive verification
User instruction: “vale pues haz lo que habias dicho”. Prioritize remaining delivery/team requirements and a bounded responsive check, without major new features or dependency migrations. Document verified CI outcomes and external Maven 429, preserve accurate revision scope, add narrow viewport reflow styles and browser tests at 320/768/1440 for public and authenticated pages. Do not invent evidence, approve prompts retroactively, change protected branches or open a PR. Prior team approval and actual task association remain unverified.

## Follow-up — independent final technical review
User instruction: “Haz los que no dependan de mis compañero”. Audit divergent branches, verify ruleset, retry the failed CI job only, compare Swagger/controller contracts, fix the confirmed VideoGrabber meta.categories import mismatch with a regression test, align search placeholder with actual supported fields, and document actual layered architecture, data relationships and exam defense. No merge, permissions change, credential disclosure or unverified approvals. Actual task link and prior team approval remain unverified.

## Follow-up — final deliverable cleanup
User instruction: “Vale pues vamos a terminarlo, quits lo de las pregunras del exmaen que eso no lo tiene que ver el creo o lo pide el profesro ?”. README defines a separate individual exam, not a submitted practice-question document. Remove the optional study guide from the delivery tree, preserve prompt/commit history, refresh delivery evidence and ruleset status, and distinguish original kickoff date from the team-reported extension. No fabricated approvals or merge; actual task link and prior team approval remain unverified.
