import { useState } from 'react';

export function ShareVideoButton({ videoId }: { videoId: string }) {
  const [result, setResult] = useState<'idle' | 'copied' | 'manual'>('idle');
  const url = new URL('/watch/' + encodeURIComponent(videoId), window.location.origin).href;
  async function share() {
    try {
      await navigator.clipboard.writeText(url);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  }
  return (
    <>
      <button type="button" onClick={share}>Share video</button>
      {result === 'copied' && <span className="share-feedback" role="status">Link copied</span>}
      {result === 'manual' && (
        <div className="share-fallback">
          <label htmlFor="share-video-url">Copy this link manually</label>
          <input id="share-video-url" readOnly value={url} onFocus={event => event.currentTarget.select()} />
        </div>
      )}
    </>
  );
}
