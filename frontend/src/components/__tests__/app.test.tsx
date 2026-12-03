import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import { useAllVideos } from '../../hooks/useAllVideos';
import { getCurrentUser, register } from '../../api/auth';
import { getProfile } from '../../api/profile';
import { getMyVideos, trackVideoOpen, uploadVideo } from '../../api/videos';

jest.mock('../../hooks/useAllVideos', () => ({ useAllVideos: jest.fn() }));
jest.mock('../../api/auth', () => ({ getCurrentUser: jest.fn(), register: jest.fn() }));
jest.mock('../../api/profile', () => ({ getProfile: jest.fn() }));
jest.mock('../../api/videos', () => ({
  uploadVideo: jest.fn(),
  trackVideoOpen: jest.fn().mockResolvedValue({}),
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
  PublicProfile: ({ email }: { email: string }) => <div>Public creator: {email}</div>,
}));

const video = {
  id: '7',
  title: 'Video tutorial',
  description: 'Watch and learn',
  channel: 'creator@example.com',
  videoUrl: '/media/7.mp4',
  thumbnailUrl: '',
  category: 'Education',
  tags: ['java'],
};

describe('ProTube navigation and authentication (US-01, US-02, US-05)', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
    jest.resetAllMocks();
    jest.mocked(useAllVideos).mockReturnValue({
      loading: 'success',
      value: [video],
      message: '',
    });
    jest.mocked(getProfile).mockResolvedValue({
      data: { email: 'creator@example.com', description: '', avatarUrl: '' },
    } as never);
    jest.mocked(getCurrentUser).mockResolvedValue({ data: { email: 'creator@example.com' } } as never);
    jest.mocked(getMyVideos).mockResolvedValue({ data: [] } as never);
    jest.mocked(uploadVideo).mockResolvedValue({} as never);
    jest.mocked(trackVideoOpen).mockResolvedValue({} as never);
  });

  async function logIn() {
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'creator@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'longpassword' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await screen.findByRole('link', { name: /My account/ });
  }

  it('lists catalog and opens a shareable video URL', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(window.location.pathname).toBe('/watch/7');
    expect(screen.getByRole('heading', { name: 'Video tutorial' })).toBeInTheDocument();
    expect(screen.getByTestId('video-extras')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /Back to explore/ }));
    expect(window.location.pathname).toBe('/');
  });

  it('search keystrokes do not create browser history entries', () => {
    render(<App />);
    const initialHistoryLength = window.history.length;
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft' } });
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft tutorial' } });
    expect(window.history.length).toBe(initialHistoryLength);
  });

  it('shows a clicked video immediately even if the catalog is being fetched again', () => {
    render(<App />);
    jest.mocked(useAllVideos).mockReturnValue({ loading: 'loading', value: [], message: '' });
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(screen.getByRole('heading', { name: video.title })).toBeInTheDocument();
    expect(screen.getByTestId('video-extras')).toBeInTheDocument();
  });

  it('keeps the search text across playback, authentication and private pages', async () => {
    window.history.replaceState({}, '', '/?q=java');
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    fireEvent.click(screen.getByRole('link', { name: /My profile/ }));
    await logIn();
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0]);
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    expect(window.location.search).toBe('?q=java');
    fireEvent.click(screen.getByRole('link', { name: 'ProTube home' }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('');
  });

  it('keeps the upload draft while visiting another page and clears it after publishing', async () => {
    window.history.replaceState({}, '', '/upload');
    render(<App />);
    await logIn();
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Draft title' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Draft description' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Education' } });
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/), { target: { value: 'java' } });
    const file = new File(['video'], 'draft.mp4', { type: 'video/mp4' });
    fireEvent.change(screen.getByLabelText(/Video file/), { target: { files: [file] } });
    fireEvent.click(screen.getByRole('link', { name: /My profile/ }));
    fireEvent.click(screen.getByRole('link', { name: /Upload video/ }));
    expect(screen.getByLabelText('Title')).toHaveValue('Draft title');
    expect(screen.getByLabelText('Description')).toHaveValue('Draft description');
    expect(screen.getByLabelText('Category')).toHaveValue('Education');
    expect(screen.getByLabelText(/Tags \(comma-separated/)).toHaveValue('java');
    fireEvent.submit(screen.getByRole('button', { name: 'Publish video' }).closest('form')!);
    await screen.findByRole('heading', { name: 'My videos' });
    expect(jest.mocked(uploadVideo).mock.calls[0][0].get('file')).toBe(file);
    fireEvent.click(screen.getByRole('link', { name: /Upload video/ }));
    expect(screen.getByLabelText('Title')).toHaveValue('');
    expect(screen.getByLabelText('Description')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Publish video' })).toBeDisabled();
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
    jest.mocked(getCurrentUser).mockRejectedValue(
      Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        response: { status: 401, data: {} },
      })
    );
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

  it.each(['/profile', '/upload', '/my-videos', '/studio'])(
    'protects direct access to %s without fetching the catalog',
    (path) => {
      window.history.replaceState({}, '', path);
      render(<App />);
      expect(window.location.pathname).toBe('/login');
      expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
      expect(useAllVideos).not.toHaveBeenCalled();
      expect(getMyVideos).not.toHaveBeenCalled();
    }
  );

  it('keeps the private destination when switching from login to registration', async () => {
    window.history.replaceState({}, '', '/upload');
    render(<App />);
    fireEvent.click(screen.getByRole('link', { name: 'Sign up' }));
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'creator@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'longpassword' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await screen.findByRole('heading', { name: 'Upload video' });
    expect(register).toHaveBeenCalledWith('creator@example.com', 'longpassword');
    expect(window.location.pathname).toBe('/upload');
    expect(screen.getByRole('link', { name: /Upload video/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Home/ })).not.toHaveAttribute('aria-current');
  });

  it('restores a search from the URL and preserves it when returning from a video', () => {
    window.history.replaceState({}, '', '/?q=java%20tutorial');
    render(<App />);
    expect(screen.getByLabelText('Search videos')).toHaveValue('java tutorial');
    expect(useAllVideos).toHaveBeenLastCalledWith('java tutorial');
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(useAllVideos).toHaveBeenLastCalledWith();
    fireEvent.click(screen.getByRole('link', { name: /Back to explore/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('java tutorial');
  });

  it('reacts to browser back and forward navigation', async () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    act(() => window.history.back());
    await screen.findByRole('heading', { name: /Explore videos/ });
    act(() => window.history.forward());
    await screen.findByRole('heading', { name: video.title });
  });

  it('opens a creator route with a decoded parameter', () => {
    window.history.replaceState({}, '', '/users/creator%40example.com');
    render(<App />);
    expect(screen.getByText('Public creator: creator@example.com')).toBeInTheDocument();
    expect(useAllVideos).not.toHaveBeenCalled();
  });

  it('opens a public video directly, reports playback errors, and links to its creator', () => {
    window.history.replaceState({}, '', '/watch/7');
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: video.title })).toBeInTheDocument();
    fireEvent.error(container.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent('This video could not be played');
    fireEvent.click(screen.getByRole('button', { name: video.channel }));
    expect(window.location.pathname).toBe('/users/creator%40example.com');
  });

  it('searches from another page and clears the query through Home', () => {
    window.history.replaceState({}, '', '/watch/7');
    render(<App />);
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'java' } });
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('?q=java');
    fireEvent.click(screen.getByRole('link', { name: /Home/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('');
  });

  it('uploads metadata and file, then opens the private library', async () => {
    window.history.replaceState({}, '', '/upload');
    jest.mocked(getMyVideos).mockResolvedValue({ data: [video] } as never);
    render(<App />);
    await logIn();
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New video' } });
    fireEvent.change(screen.getByLabelText('Description'), { target: { value: 'Description' } });
    fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'Education' } });
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/), { target: { value: 'java, tutorial' } });
    const file = new File(['video'], 'test.mp4', { type: 'video/mp4' });
    fireEvent.change(screen.getByLabelText(/Video file/), { target: { files: [file] } });
    fireEvent.submit(screen.getByRole('button', { name: 'Publish video' }).closest('form')!);
    await screen.findByRole('heading', { name: 'My videos' });
    expect(await screen.findByRole('button', { name: /Video tutorial/ })).toBeInTheDocument();
    const [form, header] = jest.mocked(uploadVideo).mock.calls[0];
    expect(form.get('file')).toBe(file);
    expect(form.get('title')).toBe('New video');
    expect(form.get('description')).toBe('Description');
    expect(form.get('category')).toBe('Education');
    expect(form.get('tags')).toBe('java,tutorial');
    expect(header).toMatch(/^Basic /);
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(window.location.pathname).toBe('/watch/7');
  });

  it('validates tags before uploading and allows retry after a failed upload', async () => {
    window.history.replaceState({}, '', '/upload');
    jest.mocked(uploadVideo).mockRejectedValue(new Error('Offline'));
    render(<App />);
    await logIn();
    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'New video' } });
    fireEvent.change(screen.getByLabelText(/Video file/), {
      target: { files: [new File(['video'], 'test.mp4', { type: 'video/mp4' })] },
    });
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/), { target: { value: 'x'.repeat(31) } });
    fireEvent.submit(screen.getByRole('button', { name: 'Publish video' }).closest('form')!);
    expect(screen.getByRole('status')).toHaveTextContent('Add up to 10 tags');
    expect(uploadVideo).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Tags \(comma-separated/), { target: { value: '' } });
    fireEvent.submit(screen.getByRole('button', { name: 'Publish video' }).closest('form')!);
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Upload failed'));
    expect(screen.getByRole('button', { name: 'Publish video' })).toBeEnabled();
  });

  it.each(['header', 'profile'])('ends the session from %s and protects private pages again', async (source) => {
    window.history.replaceState({}, '', '/profile');
    render(<App />);
    await logIn();
    expect(screen.getByText('Profile editor')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[source === 'header' ? 0 : 1]);
    expect(window.location.pathname).toBe('/');
    expect(screen.getByRole('link', { name: /Log in \/ Sign up/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /My videos/ }));
    expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
