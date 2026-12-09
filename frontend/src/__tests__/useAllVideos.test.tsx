import { act, renderHook, waitFor } from '@testing-library/react';
import { useAllVideos } from '../hooks/useAllVideos';
import { getVideos } from '../api/videos';

jest.mock('../api/videos', () => ({ getVideos: jest.fn() }));

const video = {
  id: '1',
  title: 'Search result',
  description: '',
  channel: 'creator@example.com',
  videoUrl: '/media/1.mp4',
  thumbnailUrl: '',
  category: 'Education',
  tags: [],
};

describe('video search hook (US-04 and US-08)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getVideos).mockResolvedValue({ data: [video] } as never);
  });

  it('loads the initial catalog', async () => {
    const { result } = renderHook(() => useAllVideos());
    await waitFor(() => expect(result.current.loading).toBe('success'));
    expect(result.current.value).toEqual([video]);
    expect(getVideos).toHaveBeenCalledWith('', expect.anything());
  });

  it('searches trimmed user query', async () => {
    const { result } = renderHook(() => useAllVideos('  java  '));
    await waitFor(() => expect(result.current.loading).toBe('success'));
    expect(getVideos).toHaveBeenCalledWith('java', expect.anything());
  });

  it('ignores a stale response even if the request client resolves after abort', async () => {
    let resolveOld!: (value: never) => void;
    jest.mocked(getVideos).mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; }));
    const { result, rerender } = renderHook(({ query }) => useAllVideos(query), { initialProps: { query: '' } });
    await waitFor(() => expect(getVideos).toHaveBeenCalledTimes(1));
    rerender({ query: 'new' });
    await waitFor(() => expect(result.current.loading).toBe('success'));
    await act(async () => { resolveOld({ data: [{ ...video, id: 'old' }] } as never); });
    expect(result.current.value).toEqual([video]);
  });

  it('shows an error when video API fails', async () => {
    jest.mocked(getVideos).mockRejectedValue(new Error('offline'));
    const { result } = renderHook(() => useAllVideos());
    await waitFor(() => expect(result.current.loading).toBe('error'));
    expect(result.current.message).toMatch(/offline/);
  });
});
