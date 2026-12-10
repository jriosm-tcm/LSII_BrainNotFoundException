# Gitflow and Pull Requests — LSII

Reviewed against the professor's **Gitflow & Pull Requests** teaching material on 9 December 2026. The source slides are not stored in this repository. Course README also requires a reviewed PR for contributions, at least one teammate approval, Copilot review, passing CI and traceable commits.

## Required branch model

| Branch | Base | Merge target | Lifetime |
|---|---|---|---|
| main | — | — | Permanent, protected; released work, every release tagged |
| develop | main (initial setup) | — | Permanent, protected; latest integrated work |
| task/<ticket> | develop | develop | Short-lived, one isolated ticket |
| feature/<name> | develop | develop | Short-lived, dependent commits for a feature |
| release/<version> | develop | main and develop (reviewed PRs) | Short-lived |
| hotfix/<ticket> | main | main and develop (reviewed PRs) | Short-lived |

No direct changes to main/develop after initialization. Use small Conventional Commits with the real ticket. AI-assisted commits also reference the approved preserved prompt and actual task. A requirement ID is not a substitute for a backlog item.

## Audited repository status

- At the start of this audit, main was at 63be745115225f0f55326567387dfebcb24d7ad2 and Alexis at f0ecd3b9c152a4a165660f73a6748d05fec912ad. Other existing branches: Joan, Marti, fix/alexis-review.
- **develop created on 9 December**, initialized at exactly the existing main commit 63be745115225f0f55326567387dfebcb24d7ad2. No Alexis changes integrated; main unchanged. [develop](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/tree/develop).
- GitHub reported all original branches unprotected and an empty repository ruleset list. Direct classic protection details returned 403. The connected integration has push permission but not admin/maintain permission.
- Repository settings reported merge commits, squash and rebase all allowed; automatic branch deletion disabled. Default branch remains main. These settings require owner/admin action.
- Historical integration PRs [#1](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/1), [#2](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/2), [#3](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/3) targeted main directly from Alexis; [#4](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/pull/4) synchronized main into Alexis. PR #1 has two approval records from the same teammate; PRs #2 and #3 returned no submitted review records. Do not equate merged status with required approval or Copilot review. No historical PR or commit is altered.
- Tag and release status must be verified by the owner; do not create or backdate a release to imply it was submitted before the deadline.
- The corrected CI triggers and PR template are proposed on Alexis only. The full validation workflow now targets PRs into main/develop and pushes to main/develop/Alexis; the additional CI also includes develop pushes. They take effect on the target branches after an authorized integration. Existing branches retain their current workflow until then.

## Owner/admin setup

Open [repository settings](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/settings). In general Pull Requests settings, enable squash merging only; disable merge commits/rebase and enable automatic deletion of merged short-lived branches. Keep permanent and existing contributor branches until their work is safely integrated. Use the professor's recommendation of develop as default branch only after agreeing with the team and confirming the delivery instructions still refer to main.

In Settings > Rules > Rulesets (or the corresponding branch rules UI), create an active branch ruleset targeting the exact names main and develop. Use the exact names so switching the default branch cannot accidentally drop main protection.

- Prevent direct updates/deletions and force pushes; configure PR-based updates with no ordinary contributor bypass. Do not enable a blanket update restriction that also blocks approved PR merges: verify actual ruleset behavior.
- Require a pull request, at least one approval, approval of the most recent reviewable push, and resolution of conversations. Dismiss stale approvals when appropriate.
- Allow only Squash merges; automatically request Copilot review (subject to availability for the repository).
- Require green status checks from the target branch: ProTube PR validation jobs unit-and-coverage and e2e; additional ProTube CI backend and frontend jobs if required by the team. Select actual check names from successful runs, not guessed names. Ensure these checks can run on develop PRs before making them mandatory.
- Verify protection of both branches and test the rules with a real task PR; do not self-approve or bypass the review.

## Transition plan

1. Owner configures protections and the team agrees how to integrate existing work. Do not delete the contributor branches or rewrite history.
2. Keep Alexis as the current migration/source branch. Inspect its divergence with develop, including the main-only commit, before any PR.
3. Only when the team authorizes integration and confirms the course permits post-deadline work, open a reviewed migration PR to develop (or split changes into genuinely related task branches). This is a one-time migration, not a claim that historical work used Gitflow. Link real tasks and run full CI. No PR has been opened by this audit.
4. For new tasks, start from updated develop, name the branch task/<actual-ticket>, commit and push. Use the PR template; require approval and CI, resolve Copilot review, squash and delete the short-lived branch.
5. For a real approved release, branch from develop, stabilize it, use separate reviewed PRs to main and develop as appropriate, and tag the actual released main revision. Hotfixes start from main and return to both branches. Never backdate a release.

The kickoff specified 8 December 2026 and delivery from main. The team reports an extension to 11 December 2026 (exact cutoff not independently verified). Integration cannot establish historical process compliance.

## Links

- [Course requirements](../README.md)
- [PR template](../.github/pull_request_template.md)
- [Testing and CI](TESTING.md)
- [Delivery report](../DELIVERY.md)
- [GitHub branch settings](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/settings/branches)
- [Rulesets](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/settings/rules)

## Current settings verified — 10 December

[Active ruleset 29214479](https://github.com/jriosm-tcm/LSII_BrainNotFoundException/rules/29214479) targets main and develop explicitly, requires one approval, latest-push approval, stale review dismissal, conversation resolution, Copilot review, squash-only merges and required unit-and-coverage/e2e checks. Repository-wide squash-only merges and automatic merged-branch deletion are enabled. Verify the first integration PR; preserve contributor branches by declining/deactivating deletion for long-lived sources where needed.
