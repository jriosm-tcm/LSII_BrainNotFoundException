import { createContext, useContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import type { Video } from '../types';

export type UploadDraft = {
  title: string;
  description: string;
  category: string;
  tags: string;
  file: File | null;
  thumbnail: File | null;
};

export const emptyUploadDraft: UploadDraft = {
  title: '',
  description: '',
  category: 'Other',
  tags: '',
  file: null,
  thumbnail: null,
};
type VideoState = {
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
  selectedVideo: Video | null;
  setSelectedVideo: Dispatch<SetStateAction<Video | null>>;
  uploadDraft: UploadDraft;
  setUploadDraft: Dispatch<SetStateAction<UploadDraft>>;
};

export const VideoStateContext = createContext<VideoState | null>(null);

export function useVideoState() {
  const context = useContext(VideoStateContext);
  if (!context) throw new Error('useVideoState must be used within VideoStateProvider');
  return context;
}
