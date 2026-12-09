# Video storage and sample-video setup

Provide ENV_PROTUBE_STORE_DIR as the actual host folder containing the numbered videoGrabber triples (e.g. 42.mp4, 42.json, 42.webp). There is no need to redownload them. For direct IntelliJ execution the variable is the actual host path. In Docker it is mounted at /data/videos. See [Docker setup](DOCKER.md) for Windows and Bash commands.

## Safe upgrades

Existing pgdata volumes retain their original roles and passwords. Use their current credentials or deliberately migrate them after a backup; environment changes do not reinitialize them. Switching to an external store does not copy files from the original named videos volume. Back up the database, named volume and external directory before migrating; do not mix unrelated catalog IDs. Unsetting the store variable restores the original named volume. Use a copy of irreplaceable sample content. Never run videoGrabber --recreate on a live store or docker compose down -v on important data.

## Verify the import

```bash
docker compose logs --tail=100 backend
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
curl --fail http://localhost:8080/api/videos
```

On startup, numbered JSON records with matching MP4s are imported into PostgreSQL when the ID is new. Existing database edits take precedence and JSON files remain unchanged. Uploaded media and avatars use the mounted store; video metadata remains in PostgreSQL. Verify the sample title, thumbnail and playback, then restart the backend to verify persistence. CI now generates a disposable external-store fixture and uses a non-default database user. Fresh CI and instructor-machine validation are still required.

Adding new sample files requires a backend restart for import. For uploads, select a WebP thumbnail (up to 2 MB) or capture a frame in the browser. A fresh database with an empty store starts with an empty catalog.
