import { api, videoPath } from './client';
import type { VideoComment } from '../types';
const base = (id: string) => videoPath(id) + '/comments';
export const getComments = (id: string) => api.get<VideoComment[]>(base(id));
export const postComment = (id: string, content: string) => api.post<VideoComment>(base(id), { content });
export const postReply = (id: string, parentId: number, content: string) =>
  api.post<VideoComment>(base(id) + '/' + parentId + '/replies', { content });
export const getAllLikes = (id: string) => api.get<Record<number, number>>(base(id) + '/likes');
export const getMyCommentLikes = (id: string) =>
  api.get<{ commentIds: number[] }>(base(id) + '/likes/mine');
export const getLikes = (id: string, commentId: number) =>
  api.get<{ likes: number }>(base(id) + '/' + commentId + '/likes');
export const toggleLike = (id: string, commentId: number) =>
  api.post<{ likes: number; liked: boolean }>(base(id) + '/' + commentId + '/likes', {});
