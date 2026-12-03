import { api, videoPath } from './client';
import type { Video, VideoStats } from '../types';
export const getVideos = (query = '', signal?: AbortSignal) =>
  api.get<Video[]>(query.trim() ? '/videos/search' : '/videos', {
    params: query.trim() ? { q: query.trim() } : undefined,
    signal,
  });
export const uploadVideo = (form: FormData) => api.post<{ id: string; title: string }>('/videos/upload', form);
export const editVideo = (id: string, title: string, description: string, tags?: string[], category?: string) =>
  api.put(videoPath(id) + '/metadata', {
    title,
    description,
    ...(tags !== undefined ? { tags } : {}),
    ...(category !== undefined ? { category } : {}),
  });
export const getVideoStats = (id: string) => api.get<VideoStats>(videoPath(id) + '/stats');
export const trackVideoOpen = (id: string) => api.post(videoPath(id) + '/stats/view');
export const getMyVideos = () => api.get<Video[]>('/videos/mine');
export type CreatorVideoStats = {
  views: number;
  comments: number;
  viewsLast28Days: number;
  dailyViews: { date: string; views: number }[];
  timezone: string;
};
export const getCreatorVideoStats = (id: string) => api.get<CreatorVideoStats>(videoPath(id) + '/stats/studio');
export const uploadVideoThumbnail = (id: string, file: File) => {
  const form = new FormData();
  form.append('file', file);
  return api.post<{ thumbnailUrl: string }>(videoPath(id) + '/thumbnail', form);
};
