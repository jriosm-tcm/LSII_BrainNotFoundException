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
