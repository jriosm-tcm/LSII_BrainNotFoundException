import { spawnSync } from 'node:child_process';
import { mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const fixture = resolve(dirname(fileURLToPath(import.meta.url)), '../fixtures/smoke.mp4');
if (existsSync(fixture)) process.exit(0);
mkdirSync(dirname(fixture), { recursive: true });

const result = spawnSync('ffmpeg', [
  '-hide_banner', '-loglevel', 'error', '-y',
  '-f', 'lavfi', '-i', 'color=c=black:s=320x240:r=10',
  '-t', '1', '-pix_fmt', 'yuv420p', '-c:v', 'libx264',
  '-movflags', '+faststart', fixture,
], { stdio: 'inherit' });

if (result.error || result.status !== 0) {
  console.error('Cannot generate test MP4. Install ffmpeg (with libx264 support) before running E2E.');
  process.exit(1);
}
