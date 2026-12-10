import { useParams } from 'react-router-dom';
import { SubscribeButton } from '../components/SubscribeButton';
import { PublicProfile } from '../components/PublicProfile';
import { useVideoNavigation } from '../hooks/useVideoNavigation';

export function CreatorPage() {
  const { creator = '' } = useParams();
  const openVideo = useVideoNavigation();
  return <PublicProfile key={creator} email={creator} onWatch={openVideo} actions={<SubscribeButton handle={creator}/>}  />;
}
