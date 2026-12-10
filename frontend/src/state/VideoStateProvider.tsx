import { useState } from 'react';
import type { ReactNode } from 'react';
import { Provider as ReduxProvider } from 'react-redux';
import { emptyUploadDraft, VideoStateContext } from './VideoStateContext';
import { createVideoStore } from './videoStore';

export function VideoStateProvider({ children }: { children: ReactNode }) {
  // Create one Redux store per mounted app, taking the initial search from the
  // current URL. The per-app store also isolates tests that mount App repeatedly.
  const [store] = useState(() => createVideoStore(
    new URLSearchParams(window.location.search).get('q') ?? ''
  ));
  // File objects are intentionally kept outside Redux's serializable store.
  const [uploadDraft, setUploadDraft] = useState(emptyUploadDraft);

  return (
    <ReduxProvider store={store}>
      <VideoStateContext.Provider value={{ uploadDraft, setUploadDraft }}>
        {children}
      </VideoStateContext.Provider>
    </ReduxProvider>
  );
}
