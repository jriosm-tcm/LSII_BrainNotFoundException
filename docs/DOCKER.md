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
