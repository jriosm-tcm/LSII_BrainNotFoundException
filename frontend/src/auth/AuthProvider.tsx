import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getProfile } from '../api/profile';
import type { Auth } from '../types';
import { AuthContext } from './AuthContext';

export function AuthProvider({ children }: { children: ReactNode }) {
  // Basic credentials stay in memory, as in the original main implementation.
  const [auth, setAuth] = useState<Auth | null>(null);
  const [headerAvatar, setHeaderAvatar] = useState('');

  useEffect(() => {
    if (!auth) return;
    let active = true;
    getProfile(auth.header)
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

  const signOut = () => {
    setAuth(null);
    setHeaderAvatar('');
  };

  return (
    <AuthContext.Provider value={{ auth, signIn: setAuth, signOut, headerAvatar, setHeaderAvatar }}>
      {children}
    </AuthContext.Provider>
  );
}
