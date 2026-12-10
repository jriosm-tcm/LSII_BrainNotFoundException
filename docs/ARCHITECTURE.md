# ProTube architecture — Alexis

## Deployment and application structure

```mermaid
flowchart LR
    B[Browser] -->|HTTP 8080| N[Nginx frontend]
    N -->|React static bundle| B
    N -->|API and media proxy| S[Spring Boot 8080]
    S --> F[Spring Security filters]
    F --> C[REST controllers]
    C --> V[Services]
    V --> R[Spring Data JPA repositories]
    R --> P[(PostgreSQL 16)]
    V --> M[(External MP4 and WebP store)]
    S --> M
```

Spring Boot publishes port 8080 directly. Maven prod compiles React and packages the assets in the application JAR. There is no separate Nginx service in the delivery Compose. PostgreSQL persists in pgdata; host port 5433 is bound to loopback. ENV_PROTUBE_STORE_DIR maps the external store to /data/videos. Startup imports numbered JSON records only when a corresponding MP4 exists and the ID is new. PostgreSQL edits win on restart. The UI uses React, TypeScript, Router and Redux for catalog query and selected video. File drafts stay in local state. Axios uses cookies and obtains CSRF tokens before writes.

The backend is a layered modular monolith, not microservices or hexagonal architecture. Controllers handle HTTP, services implement use cases and repository interfaces persist entities. Some service methods still return maps and combine file/database work.

## Logical data model

```mermaid
erDiagram
    APP_USERS ||..o{ VIDEO_METADATA : "owner email (logical)"
    APP_USERS ||..o{ VIDEO_COMMENTS : "author email (logical)"
    VIDEO_METADATA ||..o{ VIDEO_COMMENTS : "videoId (logical)"
    VIDEO_COMMENTS o|..o{ VIDEO_COMMENTS : "parentId (logical)"
    VIDEO_COMMENTS ||..o{ COMMENT_LIKES : "commentId (logical)"
    APP_USERS ||..o{ COMMENT_LIKES : "username stores account identity"
    VIDEO_METADATA ||..o{ VIDEO_VIEWS : "videoId (logical)"
    VIDEO_METADATA ||..o{ SAVED_VIDEOS : "videoId (logical)"
    APP_USERS ||..o{ SAVED_VIDEOS : "owner_email (logical)"
    VIDEO_METADATA ||--o{ VIDEO_METADATA_TAGS : "JPA element collection"
    APP_USERS {
      long id PK
      string email UK
      string username UK
      string passwordHash
      string description
      string avatarUrl
    }
    VIDEO_METADATA {
      string id PK
      string owner
      string title
      string description
      string category
    }
    VIDEO_METADATA_TAGS {
      string video_id FK
      int tag_position
      string tag
    }
    VIDEO_COMMENTS {
      long id PK
      string videoId
      string author
      long parentId
      string content
      datetime createdAt
    }
    COMMENT_LIKES {
      long id PK
      long commentId
      string username
    }
    VIDEO_VIEWS {
      long id PK
      string videoId
      datetime createdAt
    }
    SAVED_VIDEOS {
      long id PK
      string ownerEmail
      string collection
      string videoId
      datetime createdAt
    }
```

Entity field names are shown for readability, not exact generated SQL names. Dashed relationships are logical references; entities use scalar IDs/emails, not declared JPA associations or verified DB foreign keys. Only the tag collection uses a JPA collection join. Unique constraints cover email/username, comment_id + username, and owner_email + collection + video_id. Legacy creators may lack a registered user, and older view timestamps may be null.

## Authentication sequence

```mermaid
sequenceDiagram
    participant UI as React / Axios
    participant SEC as Spring Security
    participant DB as PostgreSQL
    UI->>SEC: GET /api/auth/csrf
    SEC-->>UI: CSRF token and session cookie
    UI->>SEC: POST /api/auth/login (form + CSRF)
    SEC->>DB: Look up user by email
    DB-->>SEC: BCrypt password hash
    SEC->>SEC: Verify password, create authenticated session
    SEC-->>UI: 200 email/publicName + HttpOnly cookie
    UI->>SEC: GET /api/auth/me (cookie)
    SEC-->>UI: Current account
    UI->>SEC: GET /api/auth/csrf (fresh token)
    UI->>SEC: Protected write (cookie + CSRF)
    SEC-->>UI: Response after owner check in service
    UI->>SEC: POST /api/auth/logout (cookie + fresh CSRF)
    SEC-->>UI: 204, invalidated session
```

Cookie Secure is configurable and should be enabled with HTTPS deployment; local HTTP is intentional. CSRF is not authentication; it protects state-changing requests made with ambient cookies. HttpOnly does not eliminate all XSS risk.

## Engineering tradeoffs

- Search ranks in Java over the playable catalog; browser pagination limits rendered cards, not server payload. For larger datasets use indexed server-side queries and pagination.
- File signature checks and size limits are not full media validation. Back up files and database together; database and filesystem writes are not one atomic transaction.
- Comment/like and saved-video uniqueness/locking address concurrent toggles; review load and real database concurrency before claiming distributed correctness.
- View cooldown is bounded and in-memory per instance/client/video, not robust bot detection.
- Hibernate schema update is used rather than versioned migrations. Consider migration tooling, FK constraints and ownership IDs for future production evolution.
