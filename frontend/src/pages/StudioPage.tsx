import { useOutletContext } from 'react-router-dom';
import { CreatorStudio } from '../components/CreatorStudio';
import type { Auth } from '../types';

export function StudioPage() {
  const { auth } = useOutletContext<{ auth: Auth }>();
  return <CreatorStudio auth={auth} />;
}
