# Running ProTube with Docker

Prerequisite: Docker Engine + Compose plugin, or Docker Desktop.

1. Clone the repository and switch to the `Alexis` branch.
2. Copy `.env.example` to `.env` and replace `POSTGRES_PASSWORD` with a strong password.
3. From the repository root run:

```bash
docker compose up --build -d
docker compose ps
docker compose logs -f backend
```

4. Open **http://localhost:8080**. React, `/api/**`, and `/media/**` all share this public origin. Nginx listens on port 80 *inside* the frontend container and forwards API/media requests to the Spring Boot backend's internal port 8080. PostgreSQL is internal to the Compose network.

Stop: `docker compose down`. Persistent PostgreSQL data and videos remain in Docker volumes. **Do not run `docker compose down -v` unless you intend to delete them.**

For a clean build: `docker compose build --no-cache`.

This setup is intended to expose only one public application port (8080). If port 8080 is already in use (for example by a locally running Spring Boot instance), stop that process before starting Docker. The Docker deployment has not yet been verified end-to-end on a fresh machine. Check backend startup, user registration, video upload/playback, and persistence after restart.

## Notes

- Docker Compose is intended for local/demo use. Configure TLS, secure secrets, migrations, backups and a proper authentication mechanism before public deployment.
- Videos stored in the Docker volume are not automatically imported from a developer's local video directory.
- PostgreSQL and the backend are not published on host ports by default.

## Verify the unified port

```bash
docker compose ps
curl -i http://localhost:8080/api/videos
```

Open http://localhost:8080 for the React interface and http://localhost:8080/api/videos for JSON. You should see a JSON array from the API (possibly empty). There is no separate `localhost:3000` frontend. **Do not use `docker compose down -v`** because it deletes the persistent database and video volumes.

The former `compose.yaml` defined only PostgreSQL and has been removed. The root `docker-compose.yml` is the single source of truth, so normal `docker compose up` now starts all three services.

## Video metadata migration (JSON → PostgreSQL)

Video metadata (ID, title, owner, description, category, ordered tags) is now stored in a relational database, using the `video_metadata` and `video_metadata_tags` tables. Uploaded MP4 and WebP files remain on the existing persistent `videos` Docker volume.

On application startup, legacy numbered `*.json` files in `ENV_PROTUBE_STORE_DIR` are imported **only if** their corresponding `*.mp4` exists and their ID is not yet in PostgreSQL. The import is idempotent and does not overwrite existing database edits. Original JSON files are deliberately **not deleted or rewritten**, so existing backups and videoGrabber content stay intact.

New uploads store their metadata in PostgreSQL and their MP4 in the video volume; they do not need a JSON sidecar. Missing MP4 files are excluded from the visible catalog rather than being presented as playable videos.

**Before upgrading an important installation:** back up **both** Docker volumes: `pgdata` and `videos`. Do not run `docker compose down -v`. The user-visible URL remains http://localhost:8080.

Verify migration:
1. Run `docker compose up --build -d`.
2. Run `docker compose logs --tail=100 backend`. Look for the number of imported legacy records and any per-file warnings.
3. Visit http://localhost:8080/api/videos and check the legacy videos, titles, categories and tags.
4. Sign in, edit a video owned by your account in Studio and save changes.
5. Restart with `docker compose restart backend` and verify the edited metadata is still present. JSON backups remain unchanged.
6. Confirm the relational table content using `docker compose exec db psql -U protube -d protube -c "SELECT id, title, owner, category FROM video_metadata LIMIT 20;"`.

If a legacy JSON record could not be imported (invalid metadata or database constraints), the backend writes a warning to the log and leaves the original files unchanged. Correct the affected JSON safely and restart to retry that ID.

The migration is code-complete but must be verified with a Docker build and database-backed integration test before claiming the assignment's persistence acceptance criteria are fully satisfied.
