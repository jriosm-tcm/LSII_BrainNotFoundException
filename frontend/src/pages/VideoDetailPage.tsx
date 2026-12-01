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

const VideoDetailPage = ({ session }: VideoDetailPageProps) => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();

  const currentSearch = searchParams.toString();

  const backToVideos = currentSearch ? `/videos?${currentSearch}` : '/videos';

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

  const video = value.find((currentVideo) => currentVideo.id === Number(id));

  if (!video) {
    return <div>Vídeo no encontrado</div>;
  }

  return (
    <div className="video-detail-page">
      <div className="video-detail">
        <Link to={backToVideos} className="back-to-videos">
          ← Volver a vídeos
        </Link>

        <h1>{video.title}</h1>

        <p className="small mb-3">
          {video.authorName ? `Subido por ${video.authorName}` : 'Vídeo del catálogo inicial'}
        </p>

        <VideoPlayer key={video.id} video={video} />

        <p className="video-description">{video.description}</p>

        <VideoComments key={`${video.id}:${session?.email ?? 'guest'}`} videoId={video.id} session={session} />
      </div>
    </div>
  );
};

export default VideoDetailPage;
