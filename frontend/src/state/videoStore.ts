import { legacy_createStore } from 'redux';
import type { Video } from '../types';

// Redux owns serializable, cross-page discovery/navigation state.
// Upload File objects stay in React state rather than Redux.
export type VideoReduxState = {
  query: string;
  selectedVideo: Video | null;
};

export type VideoAction =
  | { type: 'video/queryChanged'; payload: string }
  | { type: 'video/selectedVideoChanged'; payload: Video | null };

export const queryChanged = (query: string): VideoAction => ({
  type: 'video/queryChanged',
  payload: query,
});

export const selectedVideoChanged = (video: Video | null): VideoAction => ({
  type: 'video/selectedVideoChanged',
  payload: video,
});

export function videoReducer(
  state: VideoReduxState = { query: '', selectedVideo: null },
  action: VideoAction
): VideoReduxState {
  switch (action.type) {
    case 'video/queryChanged':
      return { ...state, query: action.payload };
    case 'video/selectedVideoChanged':
      return { ...state, selectedVideo: action.payload };
    default:
      return state;
  }
}

export const createVideoStore = (initialQuery = '') =>
  legacy_createStore(videoReducer, { query: initialQuery, selectedVideo: null });

export type VideoStore = ReturnType<typeof createVideoStore>;
