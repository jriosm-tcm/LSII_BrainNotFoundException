import { startTransition } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useVideoState } from '../state/VideoStateContext';
import { catalogPath } from '../utils/catalogPath';

export function useLogout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const { query } = useVideoState();
  return () => {
    startTransition(() => {
      signOut();
      navigate(catalogPath(query));
    });
  };
}
