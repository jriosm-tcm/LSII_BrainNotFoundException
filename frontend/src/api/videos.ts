import { api, authHeaders, videoPath } from './client';
import type { Video, VideoStats } from '../types';
export const getVideos = (query = '', signal?: AbortSignal) =>
  api.get<Video[]>(query.trim() ? '/videos/search' : '/videos',
    { params: query.trim() ? { q: query.trim() } : undefined, signal });
export const uploadVideo = (form: FormData, header: string) =>
  api.post('/videos/upload', form, { headers: authHeaders(header) });
export const editVideo = (id: string, title: string, description: string, header: string, tags?: string[], category?: string) =>
  api.put(videoPath(id) + '/metadata', { title, description, ...(tags !== undefined ? { tags } : {}), ...(category !== undefined ? { category } : {}) }, { headers: authHeaders(header) });
export const getVideoStats = (id: string) => api.get<VideoStats>(videoPath(id) + '/stats');
export const trackVideoOpen = (id: string) => api.post(videoPath(id) + '/stats/view');

export const getMyVideos = (header: string) => api.get<Video[]>('/videos/mine', { headers: authHeaders(header) });

export type CreatorVideoStats = {
  views: number;
  comments: number;
  viewsLast28Days: number;
  dailyViews: { date: string; views: number }[];
  timezone: string;
};

export const getCreatorVideoStats = (id: string, header: string) =>
  api.get<CreatorVideoStats>(videoPath(id) + '/stats/studio', { headers: authHeaders(header) });

export const uploadVideoThumbnail = (id: string, file: File, header: string) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<{ thumbnailUrl: string }>(videoPath(id) + '/thumbnail', form, { headers: authHeaders(header) });
};
