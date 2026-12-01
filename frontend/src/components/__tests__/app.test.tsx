import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import { useAllVideos } from '../../useAllVideos';
import { getCurrentUser } from '../../api/auth';
import { getProfile } from '../../api/profile';

jest.mock('../../useAllVideos', () => ({ useAllVideos: jest.fn() }));
jest.mock('../../api/auth', () => ({ getCurrentUser: jest.fn(), register: jest.fn() }));
jest.mock('../../api/profile', () => ({ getProfile: jest.fn() }));
jest.mock('../../api/videos', () => ({
  uploadVideo: jest.fn(), trackVideoOpen: jest.fn().mockResolvedValue({}),
  getMyVideos: jest.fn().mockResolvedValue({ data: [] }),
}));
jest.mock('../VideoExtras', () => ({
  VideoExtras: () => <div data-testid="video-extras">Comments panel</div>,
}));
jest.mock('../CreatorStudio', () => ({
  CreatorStudio: () => <div data-testid="studio">Creator studio</div>,
}));
jest.mock('../ProfileEditor', () => ({
  ProfileEditor: () => <div>Profile editor</div>,
}));
jest.mock('../PublicProfile', () => ({
  PublicProfile: () => <div>Public creator</div>,
}));

const video = {
  id: '7', title: 'Video tutorial', description: 'Watch and learn',
  channel: 'creator@example.com', videoUrl: '/media/7.mp4',
  thumbnailUrl: '', category: 'Education', tags: ['java'],
};

describe('ProTube navigation and authentication (US-01, US-02, US-05)', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    jest.clearAllMocks();
    jest.mocked(useAllVideos).mockReturnValue({
      loading: 'success', value: [video], message: '',
    });
    jest.mocked(getProfile).mockResolvedValue({
      data: { email: 'creator@example.com', description: '', avatarUrl: '' },
    } as never);
  });

  it('lists catalog and opens a shareable video URL', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(window.location.pathname).toBe('/watch/7');
    expect(screen.getByRole('heading', { name: 'Video tutorial' })).toBeInTheDocument();
    expect(screen.getByTestId('video-extras')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Back to explore/ }));
    expect(window.location.pathname).toBe('/');
  });

  it('search keystrokes do not create browser history entries', () => {
    render(<App />);
    const initialHistoryLength = window.history.length;
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft' } });
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft tutorial' } });
    expect(window.history.length).toBe(initialHistoryLength);
  });

  it('displays a not-found page for an unknown video', () => {
    window.history.replaceState({}, '', '/watch/999999');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Video not found' })).toBeInTheDocument();
  });

  it('displays a not-found page for unknown URL', () => {
    window.history.replaceState({}, '', '/something-missing');
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('requires login after a private-page reload and returns to destination', async () => {
    window.history.replaceState({}, '', '/studio');
    jest.mocked(getCurrentUser).mockResolvedValue({
      data: { email: 'creator@example.com' },
    } as never);
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'creator@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'longpassword' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await waitFor(() => expect(window.location.pathname).toBe('/studio'));
    expect(await screen.findByTestId('studio')).toBeInTheDocument();
  });

  it('rejects invalid login credentials with a user-facing error', async () => {
    window.history.replaceState({}, '', '/login');
    jest.mocked(getCurrentUser).mockRejectedValue(Object.assign(new Error('Unauthorized'), {
      isAxiosError: true, response: { status: 401, data: {} },
    }));
    render(<App />);
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'nobody@example.com' },
    });
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'bad-password' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });
});
