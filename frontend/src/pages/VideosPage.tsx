import { useSearchParams } from 'react-router-dom';
import { CatalogGrid } from '../components/CatalogGrid';
import { useVideoNavigation } from '../hooks/useVideoNavigation';
import { useAllVideos } from '../hooks/useAllVideos';

export function VideosPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') ?? '';
  const { loading, message, value } = useAllVideos(query);
  const openVideo = useVideoNavigation();

  return (
    <>
      {(loading === 'loading' || loading === 'idle') && <p className="loading-state">Loading videos...</p>}
      {loading === 'error' && <p role="alert">{message}</p>}
      {loading === 'success' && value.length === 0 && !query.trim() && (
        <p className="empty-state">No videos yet. Upload your first video to get started.</p>
      )}
      <div className="discover-heading">
        <div>
          <span className="eyebrow">PROTUBE DISCOVER</span>
          <h1>
            Explore videos<span className="heading-dot">.</span>
          </h1>
          <p>Watch what creators are sharing.</p>
        </div>
        <span className="live-pill">
          <span className="live-dot" /> DISCOVER
        </span>
      </div>
      <div className="catalog-toolbar">
        <span className="section-title">Latest uploads</span>
        <p>
          {value.length} {value.length === 1 ? 'video' : 'videos'}
        </p>
      </div>
      {loading === 'success' && query.trim() && value.length === 0 && (
        <p className="empty-state">No videos match your search. Try a different term.</p>
      )}
      <CatalogGrid videos={value} onWatch={openVideo} />
    </>
  );
}
