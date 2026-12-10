import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CreatorStudio } from '../CreatorStudio';
import { editVideo, getCreatorVideoStats, getMyVideos, uploadVideoThumbnail } from '../../api/videos';

jest.mock('../../api/videos', () => ({
  editVideo: jest.fn(),
  getCreatorVideoStats: jest.fn(),
  getMyVideos: jest.fn(),
  uploadVideoThumbnail: jest.fn(),
}));

const auth = { email: 'creator@example.com' };
const video = {
  id: '11',
  title: 'Original tutorial',
  description: 'Original description',
  channel: auth.email,
  videoUrl: '/media/11.mp4',
  thumbnailUrl: '',
  tags: ['java'],
  category: 'Education',
};
const stats = {
  views: 7,
  comments: 2,
  viewsLast28Days: 4,
  timezone: 'UTC',
  dailyViews: [{ date: '2026-12-01', views: 4 }],
};

describe('creator studio (US-07 and US-11)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getMyVideos).mockResolvedValue({ data: [video] } as never);
    jest.mocked(getCreatorVideoStats).mockResolvedValue({ data: stats } as never);
    jest.mocked(editVideo).mockResolvedValue({ data: {} } as never);
    jest.mocked(uploadVideoThumbnail).mockResolvedValue({ data: {} } as never);
  });

  it('renders real analytics for owned videos', async () => {
    render(<CreatorStudio auth={auth} />);
    expect(await screen.findByText('Original tutorial', { selector: 'h2' })).toBeInTheDocument();
    expect(await screen.findByText('Views over time')).toBeInTheDocument();
    expect(screen.getByText('Last 28 days · UTC')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
  });

  it('provides daily chart values in an accessible table and indicates the selected video', async () => {
    render(<CreatorStudio auth={auth} />);
    const summary = await screen.findByText('View daily analytics as a table');
    const details = summary.closest('details')!;
    details.open = true;
    const table = screen.getByRole('table', { name: 'Daily video views (UTC)' });
    expect(table.querySelector('th[scope="col"]')).toHaveTextContent('Date (UTC)');
    expect(table.querySelector('th[scope="row"]')).toHaveTextContent('2026-12-01');
    expect(table.querySelector('tbody td')).toHaveTextContent('4');
    expect(screen.getByRole('button', { name: /Original tutorial/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('saves edited title, description, tags and category', async () => {
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New title' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'New description' } });
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/i), { target: { value: 'java, spring' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Technology' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() =>
      expect(editVideo).toHaveBeenCalledWith('11', 'New title', 'New description', ['java', 'spring'], 'Technology')
    );
  });

  it('rejects invalid tag lists before reaching backend', async () => {
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/i), {
      target: { value: Array.from({ length: 11 }, (_, i) => 'tag' + i).join(',') },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('up to 10 tags'));
    expect(editVideo).not.toHaveBeenCalled();
  });

  it('shows empty state for a new creator', async () => {
    jest.mocked(getMyVideos).mockResolvedValue({ data: [] } as never);
    render(<CreatorStudio auth={auth} />);
    expect(await screen.findByText(/You have no uploads yet/)).toBeInTheDocument();
  });

  it('distinguishes a failed catalog request from an empty studio', async () => {
    jest.mocked(getMyVideos).mockRejectedValue(new Error('offline'));
    render(<CreatorStudio auth={auth} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your videos.');
    expect(screen.queryByText(/You have no uploads yet/)).not.toBeInTheDocument();
  });

  it('shows analytics failure without disabling the metadata editor', async () => {
    jest.mocked(getCreatorVideoStats).mockRejectedValue(new Error('offline'));
    render(<CreatorStudio auth={auth} />);
    expect(await screen.findByText('Analytics unavailable.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Could not load analytics');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
  });

  it('selects another upload and requests only its analytics', async () => {
    const second = { ...video, id: '12', title: 'Second upload', thumbnailUrl: '/media/12.webp' };
    jest.mocked(getMyVideos).mockResolvedValue({ data: [video, second] } as never);
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    fireEvent.click(screen.getByRole('button', { name: /Second upload/ }));
    await screen.findByDisplayValue('Second upload');
    expect(getCreatorVideoStats).toHaveBeenLastCalledWith('12');
    expect(screen.getByAltText('Current video thumbnail')).toHaveAttribute('src', expect.stringContaining('/media/12.webp'));
  });

  it('uploads a replacement thumbnail after saving metadata', async () => {
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    const thumbnail = new File(['image'], 'cover.webp', { type: 'image/webp' });
    fireEvent.change(screen.getByLabelText(/Thumbnail · WebP/), { target: { files: [thumbnail] } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Video details saved successfully.')).toBeInTheDocument();
    expect(uploadVideoThumbnail).toHaveBeenCalledWith('11', thumbnail);
    expect(editVideo).toHaveBeenCalledTimes(1);
  });

  it('reports the server error on a rejected save and allows retry', async () => {
    jest.mocked(editVideo).mockRejectedValueOnce({ isAxiosError: true, response: { data: { error: 'Forbidden' } } });
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByRole('status')).toHaveTextContent('Forbidden');
    expect(screen.getByRole('button', { name: 'Save changes' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(await screen.findByText('Video details saved successfully.')).toBeInTheDocument();
  });
});
