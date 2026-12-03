import { api } from './client';
export type Profile = { email: string; description: string; avatarUrl: string };
export const getProfile = () => api.get<Profile>('/profile/me');
export const updateProfile = (profile: Pick<Profile, 'description'>) => api.put('/profile/me', profile);
export const uploadAvatar = (file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<{ avatarUrl: string }>('/profile/me/avatar', form);
};
export const getPublicProfile = (email: string) => api.get<Profile>('/profile/' + encodeURIComponent(email));
