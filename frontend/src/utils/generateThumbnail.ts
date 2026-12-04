/**
 * Capture a browser-decoded frame from a user-selected MP4.
 * No server-side ffmpeg or extra package is required.
 */
export function generateThumbnail(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    let done = false;
    const timeout = window.setTimeout(() => fail('Could not decode a frame from this video.'), 15000);

    const cleanup = () => {
      window.clearTimeout(timeout);
      video.removeAttribute('src');
      video.load();
      URL.revokeObjectURL(url);
    };
    const fail = (reason: string) => {
      if (done) return;
      done = true;
      cleanup();
      reject(new Error(reason));
    };
    const capture = () => {
      if (done) return;
      if (!video.videoWidth || !video.videoHeight) {
        fail('The video does not contain a readable image.');
        return;
      }
      const canvas = document.createElement('canvas');
      const scale = Math.min(1, 480 / video.videoWidth);
      canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
      canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) { fail('Unable to generate a thumbnail in this browser.'); return; }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => {
        if (done) return;
        if (!blob || blob.type !== 'image/webp' || blob.size > 2 * 1024 * 1024) {
          fail('Could not generate a WebP thumbnail under 2 MB.');
          return;
        }
        done = true;
        cleanup();
        resolve(new File([blob], file.name.replace(/\.[^.]+$/, '') + '-thumbnail.webp', { type: 'image/webp' }));
      }, 'image/webp', 0.8);
    };
    video.onerror = () => fail('Could not read the selected video.');
    video.onloadeddata = () => {
      const duration = Number.isFinite(video.duration) ? video.duration : 0;
      const frameTime = duration > 0.25 ? Math.min(1, duration / 2) : 0;
      if (frameTime === 0) capture();
      else {
        video.onseeked = capture;
        video.currentTime = frameTime;
      }
    };
    video.src = url;
    video.load();
  });
}
