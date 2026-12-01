import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAllVideos } from '../useAllVideos';
import { getEnv } from '../utils/Env';
import '../styles/video-catalog.css';
import './VideosPage.css';

const VideosPage = () => {
  const [searchParams] = useSearchParams();

  const query = searchParams.get('q') ?? '';
  const currentSearch = searchParams.toString();

  const { loading, message, value } = useAllVideos(query);

  const [brokenThumbnails, setBrokenThumbnails] = useState<number[]>([]);

  useEffect(() => {
    document.title = 'ProTube - Vídeos';
  }, []);

  return (
    <main className="videos-page">
      {loading === 'success' && (
        <p className="catalog-summary">
          {value.length} {value.length === 1 ? 'vídeo' : 'vídeos'}
        </p>
      )}

      {(loading === 'loading' || loading === 'idle') && <p role="status">Cargando vídeos…</p>}

      {loading === 'error' && <p role="alert">{message}</p>}

      {loading === 'success' && value.length === 0 && (
        <p className="empty-state">
          {query.trim()
            ? 'Ningún vídeo coincide con tu búsqueda. Prueba otro término.'
            : 'Todavía no hay vídeos disponibles.'}
        </p>
      )}

      <div className="video-catalog">
        {value.map((video) => (
          <Link
            key={video.id}
            className="video-item"
            to={{
              pathname: `/video/${video.id}`,
              search: currentSearch ? `?${currentSearch}` : '',
            }}
          >
            {video.thumbnailUrl && !brokenThumbnails.includes(video.id) ? (
              <img
                src={`${getEnv().MEDIA_BASE_URL}${video.thumbnailUrl}`}
                alt={video.title}
                className="video-thumbnail"
                loading="lazy"
                onError={() =>
                  setBrokenThumbnails((current) => (current.includes(video.id) ? current : [...current, video.id]))
                }
              />
            ) : (
              <div className="video-placeholder" aria-hidden="true">
                ▶
              </div>
            )}

            <p className="video-title">{video.title}</p>

            <p className="small mb-0">
              {video.authorName ? `Subido por ${video.authorName}` : 'Vídeo del catálogo inicial'}
            </p>
          </Link>
        ))}
      </div>
    </main>
  );
};

export default VideosPage;
