import { api } from './client';
export type Profile = { email: string; username: string; description: string; avatarUrl: string; };
export const getProfile = () => api.get<Profile>('/profile/me');
export const updateProfile = (profile: Pick<Profile, 'username' | 'description'>) => api.put<Profile>('/profile/me', profile);
export const uploadAvatar = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<{ avatarUrl: string }>('/profile/me/avatar', form);
};
export const getPublicProfile = (email: string) => api.get<Profile>('/profile/' + encodeURIComponent(email));
