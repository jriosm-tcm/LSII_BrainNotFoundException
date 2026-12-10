# LSII individual exam — study guide for the Alexis implementation

These are practice questions, not leaked or official exam questions. Read the actual source and be able to demonstrate your own contribution. The official main submission differs from this post-deadline branch.

| Possible question | Answer to explain in your own words |
|---|---|
| Why three Docker services? | Separate frontend serving/proxy, backend business logic and database persistence; Compose joins them in one network and publishes the application on port 8080. |
| Why PostgreSQL instead of H2? | Course requires a real production datastore; PostgreSQL volume survives container restart. H2 remains a development/test option. |
| Where are videos stored? | MP4/WebP in mounted host directory, metadata in PostgreSQL. JSON is imported for new IDs with existing MP4, preserving DB edits. |
| How does login work? | Spring Security form filter, email lookup, BCrypt comparison, server-side session and HttpOnly cookie. GET /auth/me restores identity after reload. |
| Why CSRF? | Cookies travel automatically; an additional token validates state-changing requests. Axios fetches it and sends the header. |
| What is the difference between authentication and authorization? | Authentication identifies the account; owner checks authorize editing its video, thumbnail and private analytics. |
| What does Redux store? | Shared query and selected video, not credentials or File objects. Upload draft files stay in local state. |
| How does search work? | Backend ranks exact title, prefix, substring, then description/category/tags. Empty query returns catalog. Frontend debounces and ignores obsolete responses. |
| How does pagination work? | URL page parameter, 12 cards, bounded page numbers, reset on new search. It is client-side, not SQL pagination. |
| How are comments organized? | Parent ID for first-level replies, video ownership of comment checked, public author handle, per-account unique likes. |
| How are favorites persisted? | SavedVideo with unique owner/collection/video tuple; authenticated collection endpoints and transactions. |
| How are analytics computed? | Counts of views/comments and 28-day UTC daily counts; bounded view cooldown is single-instance. |
| What is the difference between unit and E2E tests? | Jest/JUnit isolate logic and integration; Playwright runs browser flows against disposable Docker/PostgreSQL. Some deterministic UI fixtures intercept catalog HTTP. |
| What does coverage tell us? | Executed lines/instructions/branches, not proof of no defects. Course minimum >50%; report exact metric and commit. |
| What is Swagger for? | OpenAPI contract and interactive requests; documented cookie/CSRF security and 28 operations. |
| What pattern is used? | Layered MVC/service/repository with DI, not hexagonal; Martí has an alternative ports/adapters branch. |
| How would you add creator subscriptions? | Define user story and acceptance criteria; create relation with unique subscriber/creator IDs, repository/service and authorized REST endpoints, frontend controls and tests; reviewed task PR. |
| How would you improve security? | HTTPS + Secure cookie, dependency updates after tests, rate limiting, robust file validation, backups, secrets rotation. No claim all findings are resolved. |
| Why protect main and develop? | Require reviews, green checks and resolved conversations; squash reviewed changes; protect permanent branches. |
| How was AI used? | Explain actual changes, preserved prompts and known approval/task-reference gaps. Do not claim retroactive approval. |

## Practical defense

Trace one request through frontend, security filter, controller, service, repository and database. Explain one failed test and its resolution (Maven HTTP 429 is an external download failure, not a product assertion). Show the actual delivery revision and distinguish later development improvements. Read [architecture](ARCHITECTURE.md), [API](API.md), [testing](TESTING.md), [delivery](../DELIVERY.md) and the professor's README.
