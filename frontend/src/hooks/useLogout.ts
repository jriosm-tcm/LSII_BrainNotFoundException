import { startTransition, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { logout as logoutRequest } from '../api/auth';
import { useAuth } from '../auth/AuthContext';
import { useVideoState } from '../state/VideoStateContext';
import { catalogPath } from '../utils/catalogPath';

export function useLogout() {
  const { clearSession } = useAuth();
  const navigate = useNavigate();
  const { query } = useVideoState();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const logout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    setLogoutError('');
    try {
      await logoutRequest();
      startTransition(() => {
        clearSession();
        navigate(catalogPath(query));
      });
    } catch {
      setLogoutError('Could not log out. Please try again.');
    } finally {
      setLoggingOut(false);
    }
  };
  return { logout, loggingOut, logoutError };
}
