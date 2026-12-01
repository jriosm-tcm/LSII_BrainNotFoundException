import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { PublicProfile } from '../PublicProfile';
import { getPublicProfile } from '../../api/profile';
import { getVideos } from '../../api/videos';

jest.mock('../../api/profile', () => ({ getPublicProfile: jest.fn() }));
jest.mock('../../api/videos', () => ({ getVideos: jest.fn() }));

const video = {
  id: '7', title: 'Spring Boot tutorial', description: 'Guide', channel: 'creator@example.com',
  videoUrl: '/media/7.mp4', thumbnailUrl: '', tags: ['java'], category: 'Education',
};

describe('public creator profile (US-03)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getPublicProfile).mockResolvedValue({
      data: { email: 'creator@example.com', description: 'Tutorials for everyone', avatarUrl: '' },
    } as never);
    jest.mocked(getVideos).mockResolvedValue({
      data: [video, { ...video, id: '8', channel: 'someone@example.com' }],
    } as never);
  });

  it('displays public information and only that creator’s videos', async () => {
    const onWatch = jest.fn();
    render(<PublicProfile email="creator@example.com" onWatch={onWatch} />);
    expect(screen.getByText('Loading creator profile...')).toBeInTheDocument();
    expect(await screen.findByText('Tutorials for everyone')).toBeInTheDocument();
    expect(screen.getByText('1 published video')).toBeInTheDocument();
    expect(screen.getByText('Spring Boot tutorial')).toBeInTheDocument();
    expect(screen.queryByText('Save changes')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Spring Boot tutorial/i }));
    expect(onWatch).toHaveBeenCalledWith(video);
  });

  it('shows missing-profile state for HTTP 404', async () => {
    jest.mocked(getPublicProfile).mockRejectedValue({ response: { status: 404 } });
    render(<PublicProfile email="missing@example.com" onWatch={jest.fn()} />);
    await waitFor(() => expect(screen.getByText('Creator not found')).toBeInTheDocument());
  });

  it('shows a useful error when profile request fails', async () => {
    jest.mocked(getPublicProfile).mockRejectedValue(new Error('offline'));
    render(<PublicProfile email="creator@example.com" onWatch={jest.fn()} />);
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load');
  });
});
