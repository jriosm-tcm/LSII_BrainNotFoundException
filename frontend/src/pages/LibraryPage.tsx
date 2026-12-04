import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getLibrary } from '../api/library';
import type { LibraryCollection } from '../api/library';
import { getVideos } from '../api/videos';
import type { Video } from '../types';
import { CatalogGrid } from '../components/CatalogGrid';
import { useVideoNavigation } from '../hooks/useVideoNavigation';

export function LibraryPage() {
  const [params, setParams] = useSearchParams();
  const collection: LibraryCollection = params.get('list') === 'watch-later' ? 'watch-later' : 'liked';
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const openVideo = useVideoNavigation();

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    Promise.all([getLibrary(collection), getVideos()]).then(([saved, catalog]) => {
      if (!active) return;
      const byId = new Map(catalog.data.map((video) => [video.id, video]));
      setVideos(saved.data.videoIds
        .map((id) => byId.get(id))
        .filter((video): video is Video => Boolean(video)));
      setLoading(false);
    }).catch(() => {
      if (active) { setError('Could not load your saved videos.'); setLoading(false); }
    });
    return () => { active = false; };
  }, [collection]);

  return <section className="dashboard-page library-page">
    <span className="eyebrow">YOUR SPACE</span>
    <h1>My video lists</h1>
    <p className="dashboard-subtitle">Keep track of videos you like or want to watch later.</p>
    <div className="library-tabs" role="group" aria-label="Select video list">
      <button type="button" aria-pressed={collection === 'liked'}
        onClick={() => setParams({ list: 'liked' })}>Liked videos</button>
      <button type="button" aria-pressed={collection === 'watch-later'}
        onClick={() => setParams({ list: 'watch-later' })}>Watch later</button>
    </div>
    {loading && <p className="loading-state">Loading your list...</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && videos.length === 0 && <p className="empty-state">This list is empty. Add videos while watching them.</p>}
    {!loading && !error && <CatalogGrid videos={videos} onWatch={openVideo} />}
  </section>;
}
