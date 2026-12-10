# Compose default-password compatibility hotfix

User instruction: "vale, vamos a hacerlo", in response to the proposed hotfix matching the instructor's local evaluation Compose defaults.

Change both Compose database-password expressions to use the protube fallback when ENV_PROTUBE_DB_PASS is unset or empty. Preserve explicit overrides, existing architecture, and data. Document the weak local-only default and the need for strong passwords elsewhere. Update CI to validate missing, empty and explicit configuration, smoke-test a fresh disposable default deployment, and retain full explicit-credential E2E validation. Never delete existing user volumes. Create a reviewed hotfix from main and reconcile with develop; do not move the published v1.0.0 tag. Prior team approval and a real backlog task reference for this AI-assisted change are not independently verified.
