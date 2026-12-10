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
