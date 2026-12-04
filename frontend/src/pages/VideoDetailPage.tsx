import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { VideoExtras } from '../components/VideoExtras';
import { useAllVideos } from '../hooks/useAllVideos';
import { mediaUrl } from '../utils/mediaUrl';
import { catalogPath } from '../utils/catalogPath';
import { useVideoState } from '../state/VideoStateContext';
import { getLibrary, toggleLibraryVideo } from '../api/library';
import type { LibraryCollection } from '../api/library';

export function VideoDetailPage() {
  const { id = '' } = useParams();
  return <WatchVideo key={id} id={id} />;
}

function WatchVideo({ id }: { id: string }) {
  const { auth } = useAuth();
  const navigate = useNavigate();
  const { query, selectedVideo, setSelectedVideo } = useVideoState();
  const [playbackError, setPlaybackError] = useState(false);
  const [savedLists, setSavedLists] = useState<Record<LibraryCollection, boolean>>({ liked: false, 'watch-later': false });
  const [savingList, setSavingList] = useState(false);
  const [listMessage, setListMessage] = useState('');
  const { loading, message, value } = useAllVideos();
  const video = selectedVideo?.id === id ? selectedVideo : value.find((item) => item.id === id);
  useEffect(() => {
    let active = true;
    setSavedLists({ liked: false, 'watch-later': false });
    if (!auth || !id) return;
    Promise.all([getLibrary('liked'), getLibrary('watch-later')]).then(([likes, later]) => {
      if (active) setSavedLists({
        liked: likes.data.videoIds.includes(id),
        'watch-later': later.data.videoIds.includes(id),
      });
    }).catch(() => { if (active) setListMessage('Could not load your video lists.'); });
    return () => { active = false; };
  }, [auth?.email, id]);

  const toggleSaved = async (collection: LibraryCollection) => {
    if (!auth || savingList) { if (!auth) navigate('/login'); return; }
    setSavingList(true);
    setListMessage('');
    try {
      const response = await toggleLibraryVideo(collection, id);
      setSavedLists((current) => ({ ...current, [collection]: response.data.saved }));
    } catch { setListMessage('Could not update your video list.'); }
    finally { setSavingList(false); }
  };

  const openProfile = (creator: string) => {
    setSelectedVideo(null);
    navigate('/users/' + encodeURIComponent(creator));
  };

  if (!video) {
    if (loading === 'error') return <p role="alert">{message}</p>;
    if (loading !== 'success') return <p className="loading-state">Loading videos...</p>;
    return (
      <section className="dashboard-page not-found-page">
        <h1>Video not found</h1>
        <p className="dashboard-subtitle">This video does not exist or is no longer available.</p>
        <Link className="studio-link" to={catalogPath(query)} onClick={() => setSelectedVideo(null)}>
          ← Back to explore
        </Link>
      </section>
    );
  }

  const recommended = value
    .filter((item) => item.id !== video.id)
    .map((item) => ({
      item,
      score: (item.category === video.category ? 3 : 0)
        + (item.channel === video.channel ? 2 : 0)
        + (item.tags ?? []).filter((tag) => (video.tags ?? []).includes(tag)).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ item }) => item);

  return (
    <div className="watch-layout">
      <section className="player-section">
      <Link className="back-button" to={catalogPath(query)} onClick={() => setSelectedVideo(null)}>
        ← Back to explore
      </Link>
      <video
        key={video.id}
        controls
        autoPlay
        poster={mediaUrl(video.thumbnailUrl)}
        src={mediaUrl(video.videoUrl)}
        onError={() => setPlaybackError(true)}
      />
      {playbackError && <p role="alert">This video could not be played. Check the MP4 file and its codec.</p>}
      <h1 className="watch-title">{video.title}</h1>
      <div className="watch-save-actions">
        <button type="button" disabled={savingList} aria-pressed={savedLists.liked}
          onClick={() => toggleSaved('liked')}>{savedLists.liked ? '♥ Liked' : '♡ Like video'}</button>
        <button type="button" disabled={savingList} aria-pressed={savedLists['watch-later']}
          onClick={() => toggleSaved('watch-later')}>{savedLists['watch-later'] ? '✓ Saved for later' : '+ Watch later'}</button>
      </div>
      {listMessage && <p role="status">{listMessage}</p>}
      <p className="watch-creator">
        <span className="creator-avatar">{video.channel.slice(0, 1).toUpperCase()}</span>
        <button type="button" className="creator-link" onClick={() => openProfile(video.channel)}>
          {video.channel}
        </button>
      </p>
      <p className="video-category">Category: {video.category || 'Other'}</p>
      <p className="watch-description">{video.description}</p>
      {(video.tags ?? []).length > 0 && (
        <div className="video-tags" aria-label="Video tags">
          {(video.tags ?? []).map((tag) => (
            <span className="video-tag" key={tag}>
              #{tag}
            </span>
          ))}
        </div>
      )}
      <VideoExtras video={video} auth={auth} onUpdated={setSelectedVideo} onOpenProfile={openProfile} />
      </section>
      <aside className="watch-recommendations" aria-label="Recommended videos">
        <h2>Recommended videos</h2>
        {recommended.length === 0 && <p className="watch-recommendations-empty">More videos will appear here as creators upload them.</p>}
        {recommended.map((suggestion) => (
          <Link
            key={suggestion.id}
            to={'/watch/' + encodeURIComponent(suggestion.id)}
            onClick={() => { setSelectedVideo(suggestion); setPlaybackError(false); window.scrollTo(0, 0); }}
            className="watch-recommendation"
          >
            {suggestion.thumbnailUrl
              ? <img src={mediaUrl(suggestion.thumbnailUrl)} alt="" loading="lazy" />
              : <span className="watch-recommendation-placeholder" aria-hidden="true">▶</span>}
            <span className="watch-recommendation-info">
              <strong>{suggestion.title}</strong>
              <small>{suggestion.channel}</small>
              <small>{suggestion.category || 'Other'}</small>
            </span>
          </Link>
        ))}
      </aside>
    </div>
  );
}
