import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Video } from '../types';
import { emptyUploadDraft, VideoStateContext } from './VideoStateContext';

export function VideoStateProvider({ children }: { children: ReactNode }) {
  // Keep the in-memory state that App previously held across page navigation.
  const [query, setQuery] = useState(() => new URLSearchParams(window.location.search).get('q') ?? '');
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [uploadDraft, setUploadDraft] = useState(emptyUploadDraft);

  return (
    <VideoStateContext.Provider
      value={{ query, setQuery, selectedVideo, setSelectedVideo, uploadDraft, setUploadDraft }}
    >
      {children}
    </VideoStateContext.Provider>
  );
}
