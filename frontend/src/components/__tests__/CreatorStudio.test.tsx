import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { CreatorStudio } from '../CreatorStudio';
import { editVideo, getCreatorVideoStats, getMyVideos, uploadVideoThumbnail } from '../../api/videos';

jest.mock('../../api/videos', () => ({
  editVideo: jest.fn(), getCreatorVideoStats: jest.fn(), getMyVideos: jest.fn(),
  uploadVideoThumbnail: jest.fn(),
}));

const auth = { email: 'creator@example.com', header: 'Basic example' };
const video = {
  id: '11', title: 'Original tutorial', description: 'Original description',
  channel: auth.email, videoUrl: '/media/11.mp4', thumbnailUrl: '',
  tags: ['java'], category: 'Education',
};
const stats = {
  views: 7, comments: 2, viewsLast28Days: 4, timezone: 'UTC',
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

  it('saves edited title, description, tags and category', async () => {
    render(<CreatorStudio auth={auth} />);
    await screen.findByDisplayValue('Original tutorial');
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New title' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'New description' } });
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/i), { target: { value: 'java, spring' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Technology' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(editVideo).toHaveBeenCalledWith(
      '11', 'New title', 'New description', auth.header, ['java', 'spring'], 'Technology',
    ));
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
});
