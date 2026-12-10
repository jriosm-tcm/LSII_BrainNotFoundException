# Optional Google sign-in (OpenID Connect)

Disabled by default, so the instructor can run Docker without Google credentials. Existing form login and cookie/CSRF behavior are preserved. The Google account has its own local user row and unique stable Google subject; verified email is required. Existing email collisions and email changes are rejected, not silently linked or migrated. Google-only accounts cannot use password login. No Google profile picture or Google tokens are exposed to the SPA.

## Configure and test with your own Google Cloud project

1. Open https://console.cloud.google.com/auth/overview and configure Google Auth Platform (branding, audience, test users if in testing). Create an OAuth client of type **Web application**.
2. Add the exact authorized redirect URI `http://localhost:8080/api/login/oauth2/code/google`. Use localhost, not 127.0.0.1, for this test.
3. Put the client ID and secret in an untracked .env or shell environment, never the repository, a prompt, or frontend code. Set ENV_PROTUBE_GOOGLE_ENABLED=true and the existing DB/store variables. See .env.example. For a different HTTPS deployment, configure its exact redirect URI and ENV_PROTUBE_COOKIE_SECURE=true (server/proxy configuration also required).
4. Run docker compose up --build -d from the repository root and visit http://localhost:8080/login. Select Continue with Google, use a test Google account with an email not already registered locally, and confirm the catalog, profile, reload and logout. Sign in again to check the same account is reused. Test denied/cancelled consent and ordinary password login too.
5. Turn off ENV_PROTUBE_GOOGLE_ENABLED and recreate the backend to disable it.

For development, use Docker's same-origin 8080 setup for OAuth; other frontend origins require separate callback/proxy configuration. Never use real credentials in CI.

## Evidence and limits

Tests use mocked validated OIDC identities and local authorization redirect/callback checks; they do not complete a live Google consent/token exchange. Live test requires actual client configuration and a human Google sign-in. No automatic linking of existing local accounts, account recovery/unlinking, email migration, or Google logout is implemented. Application logout invalidates the ProTube session, not the Google account. Optional status route /api/auth/google/status exposes only the enabled boolean. The new nullable unique google_subject column is created by existing Hibernate update in this course deployment.

References: https://docs.spring.io/spring-security/reference/servlet/oauth2/login/advanced.html ; https://developers.google.com/identity/openid-connect/openid-connect
