import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LibraryPage } from '../pages/LibraryPage';
import { VideoStateProvider } from '../state/VideoStateProvider';
import { getLibrary } from '../api/library';
import { getVideos, trackVideoOpen } from '../api/videos';
import type { Video } from '../types';

jest.mock('../api/library', () => ({ getLibrary: jest.fn() }));
jest.mock('../api/videos', () => ({ getVideos: jest.fn(), trackVideoOpen: jest.fn() }));

const video: Video = {
  id: '7', title: 'Saved tutorial', description: '', channel: 'creator',
  category: 'Education', tags: [], videoUrl: '/media/7.mp4', thumbnailUrl: '/media/7.webp',
};
const other = { ...video, id: '8', title: 'Other tutorial', thumbnailUrl: '' };

function mount(path = '/library') {
  return render(<MemoryRouter initialEntries={[path]}><VideoStateProvider><LibraryPage /></VideoStateProvider></MemoryRouter>);
}

beforeEach(() => {
  jest.resetAllMocks();
  jest.mocked(getVideos).mockResolvedValue({ data: [video, other] } as never);
  jest.mocked(getLibrary).mockImplementation(async collection =>
    ({ data: { videoIds: collection === 'liked' ? ['missing', '7'] : ['8'] } }) as never);
  jest.mocked(trackVideoOpen).mockResolvedValue({} as never);
});

it('renders only saved videos present in the catalog and switches collections', async () => {
  mount();
  expect(await screen.findByRole('button', { name: /Saved tutorial/ })).toBeInTheDocument();
  expect(screen.queryByText('Other tutorial')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Liked videos' })).toHaveAttribute('aria-pressed', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Watch later' }));
  expect(await screen.findByRole('button', { name: /Other tutorial/ })).toBeInTheDocument();
  expect(screen.queryByText('Saved tutorial')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Watch later' })).toHaveAttribute('aria-pressed', 'true');
  expect(getLibrary).toHaveBeenLastCalledWith('watch-later');
  fireEvent.click(screen.getByRole('button', { name: 'Liked videos' }));
  expect(await screen.findByText('Saved tutorial')).toBeInTheDocument();
});

it('shows empty saved lists', async () => {
  jest.mocked(getLibrary).mockResolvedValue({ data: { videoIds: [] } } as never);
  mount('/library?list=watch-later');
  expect(await screen.findByText(/This list is empty/)).toBeInTheDocument();
});

it('reports failed requests instead of claiming the list is empty', async () => {
  jest.mocked(getVideos).mockRejectedValue(new Error('offline'));
  mount();
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your saved videos');
  expect(screen.queryByText(/This list is empty/)).not.toBeInTheDocument();
});

it('falls back from a broken thumbnail and opens the video despite tracking failure', async () => {
  jest.mocked(trackVideoOpen).mockRejectedValue(new Error('offline'));
  const { container } = mount();
  const card = await screen.findByRole('button', { name: /Saved tutorial/ });
  const image = card.querySelector('img');
  expect(image).not.toBeNull();
  fireEvent.error(image!);
  expect(card.querySelector('img')).toBeNull();
  expect(container.querySelector('.placeholder')).not.toBeNull();
  fireEvent.click(card);
  await waitFor(() => expect(trackVideoOpen).toHaveBeenCalledWith('7'));
});
