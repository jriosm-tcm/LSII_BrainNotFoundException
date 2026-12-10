# Running ProTube with Docker

Prerequisite: Docker Engine + Compose or Docker Desktop.

## Configuration and launch

Set the course variables directly in your shell; a .env file is not required if they are exported. Run from the repository root.

```bash
export ENV_PROTUBE_DB_USER=protube
export ENV_PROTUBE_DB_PASS='your-local-password'
export ENV_PROTUBE_STORE_DIR=./store
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

PowerShell:

```powershell
$env:ENV_PROTUBE_DB_USER = "protube"
$env:ENV_PROTUBE_DB_PASS = "your-local-password"
$env:ENV_PROTUBE_STORE_DIR = "./store"
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

Alternatively copy .env.example to an untracked .env. DB user and password default to protube for isolated local evaluation, matching the instructor's example. A fresh instance can start with `docker compose up --build -d` without setting the course variables. Override the weak default password with a strong one outside isolated local evaluation. If migrating an old .env, rename POSTGRES_PASSWORD to ENV_PROTUBE_DB_PASS without changing its existing value. Compose itself maps the course variable to the PostgreSQL image's POSTGRES_PASSWORD. The store variable is optional: if unset or empty, Compose mounts ./store relative to the project root. Put the existing videoGrabber files there before starting. The explicit variable can select a different absolute or ./relative host directory. The directory is mounted read/write at /data/videos, the backend's internal store path. It must be accessible to Docker Desktop.

Open http://localhost:8080. Spring Boot serves the React SPA from its executable JAR (Maven prod profile), API, media and Swagger on one origin; Compose starts only backend and db. No independent frontend/Nginx service is used. PostgreSQL uses db:5432 internally and is published on loopback port 5433 for local development.

## Safe upgrades

If switching from the old three-container Compose, first run `docker compose down --remove-orphans` (without `-v`) in the same project directory. This removes the old Nginx container occupying port 8080 but preserves PostgreSQL volumes and external media. Then rebuild with `docker compose up --build -d`.

Existing pgdata volumes retain their original roles and passwords. Use their current credentials or deliberately migrate them after a backup; environment changes do not reinitialize them. Switching to an external store does not copy files from the original named videos volume. Back up the database, named volume and external directory before migrating; do not mix unrelated catalog IDs. To restore access to the original named volume, explicitly set ENV_PROTUBE_STORE_DIR=videos and recreate the backend with docker compose up -d. Unsetting the variable now selects ./store instead. No files are automatically copied or deleted. Use a copy of irreplaceable sample content. Never run videoGrabber --recreate on a live store or docker compose down -v on important data.

## Verify the import

```bash
docker compose logs --tail=100 backend
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
curl --fail http://localhost:8080/api/videos
```

On startup, numbered JSON records with matching MP4s are imported into PostgreSQL when the ID is new. Existing database edits take precedence and JSON files remain unchanged. Uploaded media and avatars use the mounted store; video metadata remains in PostgreSQL. Verify the sample title, thumbnail and playback, then restart the backend to verify persistence. CI now generates a disposable external-store fixture and uses a non-default database user. Fresh CI and instructor-machine validation are still required.

See [video storage](VIDEO_STORAGE.md) and [isolated tests](TESTING.md). Stop with docker compose down (without -v). This is a local/demo configuration, not a public deployment.
