# Video storage and sample-video setup

ProTube always reads video MP4/WebP and legacy `*.json` metadata from the backend's `ENV_PROTUBE_STORE_DIR`.

## Docker Compose (portable)

The default Compose settings use:

```yaml
environment:
  ENV_PROTUBE_STORE_DIR: ${PROTUBE_STORE_DIR:-/data/videos}
volumes:
  - videos:${PROTUBE_STORE_DIR:-/data/videos}
```

The mount destination and the backend variable are identical. `/data/videos` is a path **inside the container**, **not** a Windows `D:\\...` directory; the persistent data remains in Docker's named `videos` volume. You do not need to configure a Windows directory to run the application on a different computer.

To choose a different **container-internal** destination, set `PROTUBE_STORE_DIR=/your/container/path` in your local `.env`. Do not use a relative path. The default is recommended.

To inspect the files already stored inside Docker:

```bash
docker compose exec backend sh -c 'ls -lah "$ENV_PROTUBE_STORE_DIR"'
```

To import legacy files produced by videoGrabber from a local directory, copy the numbered `*.json`, `*.mp4`, `*.webp` files into the persistent Docker volume. Example for a running backend, from the project root (replace `./store` with the actual directory holding the files):

```bash
docker compose cp ./store/. backend:/data/videos/
docker compose restart backend
```

This example assumes the default `/data/videos` container path. On restart, ProTube imports existing numbered JSON metadata into PostgreSQL, but only where the matching MP4 exists. Use a disposable environment for experimenting with imports; copying files with the same names can replace existing files.

**Do not use `docker compose down -v`** if you need to keep PostgreSQL or videos.

## IntelliJ / development

Set `ENV_PROTUBE_STORE_DIR` in the local IntelliJ run configuration to a folder that exists on that computer (e.g. `C:\\Users\\<your-user>\\Videos\\ProTube`). Keep personal absolute paths, passwords and other secrets out of shared `.run/*.run.xml` files.

## Thumbnails

During upload, choose a custom **WebP** file (up to 2 MB), or click **Use a frame from this video** to capture an MP4 frame in the browser. The generated WebP is uploaded with the video; the browser must support the video codec and WebP canvas encoding. An unsupported codec may require a manually selected WebP image.

## A fresh demo

A fresh installation contains an empty PostgreSQL database and an empty video volume. To demonstrate the catalog with sample videoGrabber content, generate the sample files first, copy them into the video volume and restart the backend, or upload videos through the UI. Do not claim sample content comes pre-installed.
