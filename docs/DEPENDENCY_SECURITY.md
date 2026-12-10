# Dependency security audit

The independent workflow [ProTube dependency security](../.github/workflows/dependency-security.yml) scans the frontend lockfile, resolved E2E dependencies, and Maven application dependencies. It runs on pushes and pull requests involving main/develop/Alexis as configured. No repository secrets or code-scanning dashboard permissions are requested; reports are downloadable in Actions. Findings fail this independent workflow; a scanner outage or incomplete report must not be interpreted as clean. Do not make it a required merge check until findings are triaged with the team.

## Scope and limitations

- npm: full dependency report and production-only report. E2E currently has no tracked lockfile; its audit resolves a temporary lockfile in CI and attaches it for traceability. Commit a reproducible E2E lockfile separately after review.
- Maven: OSV-Scanner checks direct/transitive application dependencies from pom.xml. The Maven resolver does not currently cover test-scoped dependencies. Image/OS packages, Maven plugins, and runtime reachability require separate review.
- Current baseline contains Spring Boot 3.3.3, Jackson databind 2.17.2, PostgreSQL JDBC 42.7.2 and springdoc 2.6.0; frontend versions must be read from package-lock.json, not just package.json ranges. Old versions alone are not proof of an exploitable vulnerability.
- Spring Boot upgrades must be planned with compatible Springdoc/Spring Security/JDK versions. Do not automatically force major npm upgrades or override individual Spring modules without checking the BOM.
- Review advisories by actual locked version, severity, production/test scope and affected feature. Update compatible dependencies in small commits; run existing CI, OpenAPI and E2E, then rerun the independent audit.
- This is dependency vulnerability scanning, not a complete penetration test or SonarQube analysis.

## Local commands

From frontend: npm ci; npm audit; npm audit --omit=dev.
From repository root using the installed OSV Scanner v2: osv-scanner scan source --lockfile=backend/pom.xml.
Reports and real advisory IDs are pending first workflow results. See https://google.github.io/osv-scanner/supported-languages-and-lockfiles/ and https://spring.io/security/.

## First observed scan — 10 December 2026

[Workflow run 48537128152](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48537128152).

| Scope | Results |
|---|---|
| Frontend npm full tree | 39 vulnerable package entries (2 critical, 16 high, 20 moderate, 1 low) |
| Frontend npm omit dev | 10 entries (1 critical, 6 high, 3 moderate) |
| E2E resolved npm tree | 0 entries |
| Maven OSV | 111 package/advisory records, 25 distinct package/version pairs; not 111 independently exploitable application vulnerabilities |

Priority: axios and Vite, plus transitive cross-spawn/handlebars and other build tooling; Spring Boot 3.3.3 BOM (Tomcat, Spring Framework, Spring Security, Jackson), then other libraries. Some advisories require features or environments not used in ProTube. The npm audit's suggested major Jest downgrades must not be blindly applied. The production-only npm report includes tooling declared under dependencies; distinguish that from packages actually bundled in the Nginx image.

### First remediation

Updated the PostgreSQL JDBC driver from 42.7.2 to 42.7.15, released 23 November 2026, within the same 42.7 release family. The prior version was flagged for GHSA-98qh-xjc8-98pq / CVE-2026-42198 (fixed since 42.7.11); 42.7.15 is a newer security release. Sources: https://jdbc.postgresql.org/ and https://jdbc.postgresql.org/changelogs/2026-04-28-42.7.11-release/. No database schema, server version, volume or credentials changed. New CI, PostgreSQL persistence/E2E and repeat scan are required before declaring the update validated. Other findings remain open.

## Targeted frontend update — 10 December 2026

The JDBC update passed all functional checks (104 Jest, 99 JUnit, 3 Playwright), and OSV decreased from 111 to 110 Maven package/advisory records, with no PostgreSQL JDBC finding in the repeated report ([validation](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48537581888), [audit](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48537581545)).

Axios 1.12.2 → 1.22.0 and Vite 7.1.5 → 7.3.8 were resolved by npm using exact versions, without forcing a major update or editing integrity hashes. The generated manifest/lockfile candidate passed npm ci, TypeScript/Vite build, ESLint and all 104 Jest cases, retaining 94.91% line coverage. The candidate audit reported 35 affected package entries instead of 39 (2 critical, 13 high, 19 moderate, 1 low); Axios, Vite, follow-redirects and form-data no longer appear in that report. Remaining findings need triage; no claim that the frontend is vulnerability-free. [Candidate run and artifacts](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48540263560).

The committed lockfile is reconstructed from the npm-generated candidate's complete 39-entry delta and verified root manifest. Repeat the usual CI, Docker and independent audit against the committed revision. The temporary, fixed-version proposal workflow is removed to avoid accidentally downgrading a later version.

### Spring migration decision

The last open-source Spring Boot 3.5 release was 3.5.16 (25 June 2026), so a 3.x-only upgrade does not restore ongoing OSS security maintenance. Spring Boot 4.2.0 is a published release and springdoc 3.2.1 is built for it. A major migration must be tested separately (Jackson compatibility, test starter/modules, Security filters, JPA, Swagger and disposable PostgreSQL persistence). No Spring upgrade has been applied yet. See https://spring.io/blog/2026/06/25/spring-boot-3-5-16-available-now/, https://spring.io/blog/2026/11/19/spring-boot-4-2-0-available-now/ and https://springdoc.org/faq.html.

## Deferred candidate — 10 December 2026

[Candidate workflow](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/actions/runs/48540964559) resolved cross-spawn 7.1.2 and handlebars 4.7.10 with npm and ran 104 Jest tests, build and lint successfully. Full audit: 25 affected package entries (0 critical, 1 high, 24 moderate); omit-dev: 1 high (brace-expansion). This candidate changes 407 lockfile entries and is **not integrated**. The committed application still reports 35 affected npm entries (2 critical) and 110 Maven package/advisory records. The user chose to move on from dependency work to delivery documentation; retain the candidate artifacts for a later reviewed update and do not claim its results for the current lockfile. No Spring Boot major migration performed.
