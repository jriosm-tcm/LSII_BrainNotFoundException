import { api } from './client';
import type { Auth } from '../types';

export const register = (email: string, password: string, username: string) =>
  api.post('/auth/register', { email, password, username });

export const login = (email: string, password: string) =>
  api.post<Auth>('/auth/login', new URLSearchParams({ email: email.trim(), password }), {
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  });

export const getCurrentUser = (signal?: AbortSignal) => api.get<Auth>('/auth/me', { signal });
export const logout = () => api.post('/auth/logout');

export const getGoogleLoginStatus = (signal?: AbortSignal) => api.get<{ enabled: boolean }>('/auth/google/status', { signal });
