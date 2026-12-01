import { useEffect } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { useAllVideos } from '../useAllVideos';
import type { AuthSession } from '../api/auth';
import VideoPlayer from '../components/VideoPlayer';
import VideoComments from '../components/VideoComments';
import './VideoDetailPage.css';

type VideoDetailPageProps = {
  session: AuthSession | null;
};

function formatInitialDescription(description: string): string {
  return description
      .replace(/\\+r\\+n/g, '\n')
      .replace(/\\+[nr]/g, '\n')
      .replace(/\\+"/g, '"')
      .replace(/\r\n?/g, '\n')
      .trim();
}

const VideoDetailPage = ({ session }: VideoDetailPageProps) => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const currentSearch = searchParams.toString();

  const backToVideos = currentSearch
      ? `/videos?${currentSearch}`
      : '/videos';

  const { loading, message, value } = useAllVideos();

  useEffect(() => {
    document.title = 'ProTube - Detalle del vídeo';
  }, []);

  if (loading === 'loading' || loading === 'idle') {
    return <div>Cargando vídeo…</div>;
  }

  if (loading === 'error') {
    return (
        <div>
          <h3>Error</h3>
          <p>{message}</p>
        </div>
    );
  }

  const video = value.find(
      (currentVideo) => currentVideo.id === Number(id)
  );

  if (!video) {
    return <div>Vídeo no encontrado</div>;
  }

  const rawDescription = video.description ?? '';

  const description =
      video.authorName === null
          ? formatInitialDescription(rawDescription)
          : rawDescription.trim();

  const paragraphs = description
      ? description.split(/\n\s*\n/)
      : [];

  const descriptionTitleId = `video-description-title-${video.id}`;

  return (
      <div className="video-detail-page">
        <div className="video-detail">
          <Link to={backToVideos} className="back-to-videos">
            ← Volver a vídeos
          </Link>

          <h1>{video.title}</h1>

          <p className="small mb-3">
            {video.authorName
                ? `Subido por ${video.authorName}`
                : 'Vídeo del catálogo inicial'}
          </p>

          <VideoPlayer key={video.id} video={video} />

          <section
              className="video-description"
              aria-labelledby={descriptionTitleId}
          >
            <h2 id={descriptionTitleId}>Descripción</h2>

            {paragraphs.length > 0 ? (
                paragraphs.map((paragraph, index) => (
                    <p key={`${video.id}:${index}`}>
                      {paragraph}
                    </p>
                ))
            ) : (
                <p className="description-empty">
                  Este vídeo no tiene descripción.
                </p>
            )}
          </section>

          <VideoComments
              key={`${video.id}:${session?.email ?? 'guest'}`}
              videoId={video.id}
              session={session}
          />
        </div>
      </div>
  );
};

export default VideoDetailPage;
