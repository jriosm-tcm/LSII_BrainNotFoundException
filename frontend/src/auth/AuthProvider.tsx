import { useCallback, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import axios from 'axios';
import { getCurrentUser } from '../api/auth';
import { getProfile } from '../api/profile';
import { SESSION_EXPIRED_EVENT } from '../api/client';
import type { Auth } from '../types';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<Auth | null>(null);
  const [checking, setChecking] = useState(true);
  const [sessionError, setSessionError] = useState('');
  const [headerAvatar, setHeaderAvatar] = useState('');

  const clearSession = useCallback(() => {
    setAuth(null);
    setHeaderAvatar('');
    setSessionError('');
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const onExpired = () => clearSession();
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    getCurrentUser(controller.signal)
      .then((response) => {
        if (!controller.signal.aborted) {
          setAuth(response.data);
          setSessionError('');
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        if (axios.isAxiosError(error) && error.response?.status === 401) clearSession();
        else setSessionError('Could not check your session. Please try again.');
      })
      .finally(() => {
        if (!controller.signal.aborted) setChecking(false);
      });
    return () => {
      controller.abort();
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
    };
  }, [clearSession]);

  useEffect(() => {
    if (!auth) return;
    let active = true;
    getProfile()
      .then((response) => {
        if (active) setHeaderAvatar(response.data.avatarUrl || '');
      })
      .catch(() => {
        if (active) setHeaderAvatar('');
      });
    return () => {
      active = false;
    };
  }, [auth]);

  const signIn = (user: Auth) => {
    setAuth(user);
    setHeaderAvatar('');
    setSessionError('');
    setChecking(false);
  };

  return (
    <AuthContext.Provider value={{ auth, checking, sessionError, signIn, clearSession, headerAvatar, setHeaderAvatar }}>
      {children}
    </AuthContext.Provider>
  );
}
