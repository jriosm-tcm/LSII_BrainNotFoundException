import { api } from './client';

export type LibraryCollection = 'liked' | 'watch-later';

export const getLibrary = (collection: LibraryCollection) =>
  api.get<{ videoIds: string[] }>('/library/' + collection);

export const toggleLibraryVideo = (collection: LibraryCollection, videoId: string) =>
  api.post<{ saved: boolean }>('/library/' + collection + '/' + encodeURIComponent(videoId));
