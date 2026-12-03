import { useNavigate } from 'react-router-dom';
import { trackVideoOpen } from '../api/videos';
import type { Video } from '../types';
import { useVideoState } from '../state/VideoStateContext';

export function useVideoNavigation() {
  const navigate = useNavigate();
  const { setSelectedVideo } = useVideoState();
  return (video: Video) => {
    void trackVideoOpen(video.id).catch(() => {});
    setSelectedVideo(video);
    navigate('/watch/' + encodeURIComponent(video.id));
  };
}
