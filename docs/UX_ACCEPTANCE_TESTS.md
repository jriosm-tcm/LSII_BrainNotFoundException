# ProTube UX acceptance checks — Priority 4

Status: implementation in branch `Alexis`; **manual and automated verification still required**.

Related requirements: `REQUIREMENT.md` US-02, US-03, US-05, US-09, US-10.

## Prerequisites
- `docker compose -f docker-compose.yml up --build -d`
- Two registered users, A and B, each with a separate browser session
- A public video uploaded by user A and several comments (one from each account)

## Checks
1. Open a video from Home. Check that the address becomes `/watch/{id}`.
2. Copy the video address into a private window; it should load without signing in.
3. Load `/watch/999999999999999999`; it should show **Video not found**, not a blank screen or broken player.
4. Open an unknown route, such as `/not-a-page`; it should show **Page not found**.
5. On a video, click the creator's **public username**. It should open `/users/{encoded-handle}`, showing avatar, description and that creator's public videos without edit controls or login email.
6. Reload that public creator URL (F5). It should load without signing in.
7. Open an unknown `/users/{encoded-handle}` profile; it should show **Creator not found**.
8. User B comments on a video from user A. User A replies. The reply should appear underneath its parent and not as an unrelated top-level comment.
9. Verify **Reply** only appears for a top-level comment; attempts to reply to a reply must be rejected by the backend. The existing thread remains visible after refresh.
10. Like and unlike root comments and replies. The button must show **Unlike** for comments liked by the signed-in user and keep that state after refreshing, while counts remain correct.
11. User A visits `/studio`, `/my-videos`, `/profile` and `/upload`, then reloads each page. While the HttpOnly server session cookie remains valid, they should stay signed in on the same route. After logout/session expiry, a private route should require login.
12. User B cannot edit user A's content, or see user A's private Studio analytics. Server-side authorization must return 403 for wrong owner.
13. Confirm browser Back/Forward navigates correctly between Home, video page, creator profile, and Studio.
14. Confirm mobile viewport renders readable profile information and nested comments.

## Known limitation
ProTube now uses a server-managed session cookie and CSRF tokens, so refreshes should keep the signed-in state until the server session expires. A username change can invalidate old profile links that used the previous username; permanent creator IDs/redirects are a possible future improvement.

## Release verification
- [ ] `npm run build` succeeds in `frontend/`
- [ ] `mvn -B -Pdev test` succeeds in `backend/`
- [ ] `docker compose -f docker-compose.yml up --build -d` succeeds
- [ ] Manual checks above verified with two accounts
- [ ] PR reviewed by teammate and CI green
