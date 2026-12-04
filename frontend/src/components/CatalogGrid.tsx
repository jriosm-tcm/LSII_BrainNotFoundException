import { useState } from 'react';
import type { Video } from '../types';
import { mediaUrl } from '../utils/mediaUrl';

export function CatalogGrid({ videos, onWatch }: { videos: Video[]; onWatch: (video: Video) => void }) {
  const [brokenThumbnails, setBrokenThumbnails] = useState<string[]>([]);

  return (
    <section className="video-grid" aria-label="Available videos">
      {videos.map((video) => (
        <button type="button" className="video-card" key={video.id} onClick={() => onWatch(video)}>
          {video.thumbnailUrl && !brokenThumbnails.includes(video.id) ? (
            <img
              src={mediaUrl(video.thumbnailUrl)}
              alt=""
              loading="lazy"
              onError={() =>
                setBrokenThumbnails((current) => (current.includes(video.id) ? current : [...current, video.id]))
              }
            />
          ) : (
            <div className="placeholder" aria-hidden="true">
              ▶
            </div>
          )}
          <div className="video-card-info">
            <span className="creator-avatar">{video.channel.slice(0, 1).toUpperCase()}</span>
            <div className="video-card-text">
              <strong>{video.title}</strong>
              <span>{video.channel}</span>
            </div>
          </div>
        </button>
      ))}
    </section>
  );
}
