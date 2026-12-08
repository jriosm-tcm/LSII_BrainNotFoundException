import { fireEvent, render, screen } from '@testing-library/react';
import { VideoStateProvider } from '../state/VideoStateProvider';
import { useVideoState } from '../state/VideoStateContext';
import { createVideoStore, queryChanged, selectedVideoChanged } from '../state/videoStore';
import type { Video } from '../types';

const video: Video = {
  id: '7',
  title: 'Java tutorial',
  description: 'Study',
  channel: 'creator',
  videoUrl: '/media/7.mp4',
  thumbnailUrl: '',
  category: 'Education',
  tags: ['java'],
};

function StateProbe() {
  const { query, setQuery, selectedVideo, setSelectedVideo, uploadDraft, setUploadDraft } = useVideoState();
  return (
    <div>
      <span data-testid="query">{query}</span>
      <span data-testid="selected">{selectedVideo?.title ?? 'None'}</span>
      <span data-testid="draft">{uploadDraft.file?.name ?? 'None'}</span>
      <button onClick={() => setQuery(previous => previous + ' tutorial')}>Search</button>
      <button onClick={() => setSelectedVideo(video)}>Choose video</button>
      <button onClick={() => setSelectedVideo(previous => previous ? null : video)}>Toggle video</button>
      <button onClick={() => setUploadDraft(previous => ({
        ...previous,
        file: new File(['mp4'], 'tutorial.mp4', { type: 'video/mp4' }),
      }))}>Choose file</button>
    </div>
  );
}

describe('Redux video state integration', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('updates serializable shared search and video selection through Redux', () => {
    const store = createVideoStore('initial');
    expect(store.getState().query).toBe('initial');
    store.dispatch(queryChanged('java'));
    store.dispatch(selectedVideoChanged(video));
    expect(store.getState()).toEqual({ query: 'java', selectedVideo: video });
    store.dispatch(selectedVideoChanged(null));
    expect(store.getState().selectedVideo).toBeNull();
  });

  it('keeps state across React rerenders and reads the initial search from the URL', () => {
    window.history.replaceState({}, '', '/?q=java');
    const page = render(
      <VideoStateProvider><StateProbe /></VideoStateProvider>
    );
    expect(screen.getByTestId('query')).toHaveTextContent('java');
    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByTestId('query')).toHaveTextContent('java tutorial');
    fireEvent.click(screen.getByRole('button', { name: 'Choose video' }));
    expect(screen.getByTestId('selected')).toHaveTextContent('Java tutorial');
    page.rerender(<VideoStateProvider><StateProbe /></VideoStateProvider>);
    expect(screen.getByTestId('selected')).toHaveTextContent('Java tutorial');
    fireEvent.click(screen.getByRole('button', { name: 'Toggle video' }));
    expect(screen.getByTestId('selected')).toHaveTextContent('None');
  });

  it('keeps upload File objects outside Redux while retaining the existing draft API', () => {
    render(<VideoStateProvider><StateProbe /></VideoStateProvider>);
    fireEvent.click(screen.getByRole('button', { name: 'Choose file' }));
    expect(screen.getByTestId('draft')).toHaveTextContent('tutorial.mp4');
  });
});
