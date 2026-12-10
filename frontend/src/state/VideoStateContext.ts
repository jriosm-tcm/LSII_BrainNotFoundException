import { createContext, useCallback, useContext } from 'react';
import type { Dispatch, SetStateAction } from 'react';
import { useDispatch, useSelector, useStore } from 'react-redux';
import type { Video } from '../types';
import type { VideoReduxState, VideoStore } from './videoStore';
import { queryChanged, selectedVideoChanged } from './videoStore';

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

type UploadDraftState = {
  uploadDraft: UploadDraft;
  setUploadDraft: Dispatch<SetStateAction<UploadDraft>>;
};

type VideoState = UploadDraftState & {
  query: string;
  setQuery: Dispatch<SetStateAction<string>>;
  selectedVideo: Video | null;
  setSelectedVideo: Dispatch<SetStateAction<Video | null>>;
};

// File objects should not be stored in Redux. Keep the upload form's draft in React state.
export const VideoStateContext = createContext<UploadDraftState | null>(null);

// The existing component-facing hook preserves the previous API while routing
// shared search/video selection through the real Redux store.
export function useVideoState(): VideoState {
  const draft = useContext(VideoStateContext);
  const query = useSelector((state: VideoReduxState) => state.query);
  const selectedVideo = useSelector((state: VideoReduxState) => state.selectedVideo);
  const dispatch = useDispatch<VideoStore['dispatch']>();
  const store = useStore<VideoStore>();

  const setQuery = useCallback<Dispatch<SetStateAction<string>>>((next) => {
    const resolved = typeof next === 'function' ? next(store.getState().query) : next;
    dispatch(queryChanged(resolved));
  }, [dispatch, store]);

  const setSelectedVideo = useCallback<Dispatch<SetStateAction<Video | null>>>((next) => {
    const resolved = typeof next === 'function' ? next(store.getState().selectedVideo) : next;
    dispatch(selectedVideoChanged(resolved));
  }, [dispatch, store]);

  if (!draft) throw new Error('useVideoState must be used within VideoStateProvider');
  return { ...draft, query, selectedVideo, setQuery, setSelectedVideo };
}
