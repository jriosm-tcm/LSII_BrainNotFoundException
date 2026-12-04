import { createContext, useContext } from 'react';
import type { Auth } from '../types';

type AuthContextValue = {
  auth: Auth | null;
  checking: boolean;
  sessionError: string;
  signIn: (auth: Auth) => void;
  clearSession: () => void;
  headerAvatar: string;
  setHeaderAvatar: (url: string) => void;
};
export const AuthContext = createContext<AuthContextValue | null>(null);
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
