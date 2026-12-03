import { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { getMyVideos } from '../api/videos';
import { CatalogGrid } from '../components/CatalogGrid';
import { useVideoNavigation } from '../hooks/useVideoNavigation';
import type { Auth, Video } from '../types';

export function MyVideosPage() {
  const { auth } = useOutletContext<{ auth: Auth }>();
  const [videos, setVideos] = useState<Video[]>([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const openVideo = useVideoNavigation();

  useEffect(() => {
    let active = true;
    getMyVideos(auth.header)
      .then((response) => {
        if (active) {
          setVideos(response.data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setMessage('Could not load your videos');
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [auth.header]);

  return (
    <section className="dashboard-page">
      <span className="eyebrow">CREATOR STUDIO</span>
      <h1>My videos</h1>
      <p className="dashboard-subtitle">All the videos you've uploaded.</p>
      {loading && <p className="loading-state">Loading your videos...</p>}
      {message && <p role="alert">{message}</p>}
      {!loading && !message && videos.length === 0 && (
        <p className="empty-state">You haven't uploaded any videos yet.</p>
      )}
      <CatalogGrid videos={videos} onWatch={openVideo} />
      <Link className="studio-link" to="/upload">
        ＋ Upload another video
      </Link>
    </section>
  );
}
