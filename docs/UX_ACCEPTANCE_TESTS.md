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
5. On a video, click its creator's email. It should open `/users/{encoded-email}`, showing avatar, description, and public videos without edit controls.
6. Reload that public creator URL (F5). It should load without signing in.
7. Open an unknown `/users/{encoded-email}` profile; it should show **Creator not found**.
8. User B comments on a video from user A. User A replies. The reply should appear underneath its parent and not as an unrelated top-level comment.
9. Reply to an existing reply. The nested layout must remain visible after refreshing the video page.
10. Verify likes continue working on root comments and replies.
11. User A visits `/studio`, `/my-videos`, `/profile` and `/upload`, then reloads each page. The UI should request authentication (no password persisted in localStorage or sessionStorage) and return to the requested private page upon login.
12. User B cannot edit user A's content, or see user A's private Studio analytics. Server-side authorization must return 403 for wrong owner.
13. Confirm browser Back/Forward navigates correctly between Home, video page, creator profile, and Studio.
14. Confirm mobile viewport renders readable profile information and nested comments.

## Known limitation
ProTube uses stateless HTTP Basic credentials kept in React memory. On a full reload the browser loses the in-memory session; the user must log in again. A future proper session/token implementation could provide persistent authenticated reloads without storing raw credentials in browser storage.

## Release verification
- [ ] `npm run build` succeeds in `frontend/`
- [ ] `mvn -B -Pdev test` succeeds in `backend/`
- [ ] `docker compose -f docker-compose.yml up --build -d` succeeds
- [ ] Manual checks above verified with two accounts
- [ ] PR reviewed by teammate and CI green
