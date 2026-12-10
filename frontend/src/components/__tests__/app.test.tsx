import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import App from '../../App';
import { useAllVideos } from '../../hooks/useAllVideos';
import { getCurrentUser, getGoogleLoginStatus, login, logout, register } from '../../api/auth';
import { SESSION_EXPIRED_EVENT } from '../../api/client';
import { getRating, getSubscription, getProgress } from '../../api/engagement';
import { getProfile } from '../../api/profile';
import { getMyVideos, trackVideoOpen, uploadVideo } from '../../api/videos';

jest.mock('../../api/engagement',()=>({getRating:jest.fn(),getSubscription:jest.fn(),getProgress:jest.fn(),saveProgress:jest.fn().mockResolvedValue({})}));
jest.mock('../../hooks/useAllVideos', () => ({ useAllVideos: jest.fn() }));
jest.mock('../../api/auth', () => ({
  getCurrentUser: jest.fn(),
  getGoogleLoginStatus: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
  register: jest.fn(),
}));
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
    window.localStorage.clear();
    jest.resetAllMocks();
    jest.mocked(getRating).mockResolvedValue({data:{average:0,count:0,ownRating:0}} as never);
    jest.mocked(getSubscription).mockResolvedValue({data:{subscribed:false,canSubscribe:true}} as never);
    jest.mocked(getProgress).mockResolvedValue({data:{videoId:'7',seconds:0,updatedAt:null}} as never);
    jest.mocked(useAllVideos).mockReturnValue({
      loading: 'success',
      value: [video],
      message: '',
    });
    jest.mocked(getProfile).mockResolvedValue({
      data: { email: 'creator@example.com', description: '', avatarUrl: '' },
    } as never);
    jest.mocked(getGoogleLoginStatus).mockResolvedValue({ data: { enabled: false } } as never);
    jest.mocked(getCurrentUser).mockRejectedValue({ isAxiosError: true, response: { status: 401 } });
    jest.mocked(login).mockResolvedValue({ data: { email: 'creator@example.com', publicName: 'creator-1' } } as never);
    jest.mocked(logout).mockResolvedValue({} as never);
    jest.mocked(getMyVideos).mockResolvedValue({ data: [] } as never);
    jest.mocked(uploadVideo).mockResolvedValue({} as never);
    jest.mocked(trackVideoOpen).mockResolvedValue({} as never);
  });

  async function renderApp() {
    const result = render(<App />);
    await act(async () => {});
    return result;
  }

  async function logIn() {
    await screen.findByLabelText('Email address');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Log in' })).toBeEnabled());
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'creator@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'longpassword' } });
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }));
    await screen.findByRole('link', { name: /My account/ });
  }

  it('switches language and restores it on remount', async () => {
    const first = await renderApp();
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'es' } });
    expect(screen.getByRole('heading', { name: /Explorar vídeos/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Inicio' })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('es');
    first.unmount();
    await renderApp();
    expect(screen.getByLabelText('Language')).toHaveValue('es');
    fireEvent.change(screen.getByLabelText('Language'), { target: { value: 'ca' } });
    expect(screen.getByRole('link', { name: 'Inici' })).toBeInTheDocument();
  });

  it('switches theme and restores the preference on remount and login', async () => {
    const first = await renderApp();
    const toggle = screen.getByRole('button', { name: 'Light theme' });
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(toggle);
    expect(document.documentElement).toHaveAttribute('data-theme', 'light');
    expect(window.localStorage.getItem('protube.theme')).toBe('light');
    first.unmount();
    window.history.replaceState({}, '', '/login');
    await renderApp();
    expect(screen.getByRole('button', { name: 'Light theme' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Light theme' }));
    expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  });

  it('filters categories before pagination and preserves the query', async () => {
    window.history.replaceState({}, '', '/?q=java&page=2');
    jest.mocked(useAllVideos).mockReturnValue({
      loading: 'success', message: '', value: Array.from({ length: 25 }, (_, i) => ({
        ...video, id: String(i + 100), title: 'Filter video ' + i,
        category: i < 13 ? 'Education' : 'Music',
      })),
    });
    await renderApp();
    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: 'Music' } });
    expect(window.location.search).toBe('?q=java&category=Music');
    expect(screen.getByRole('button', { name: /Filter video 13/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Filter video 0 / })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Catalog pagination' })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: '' } });
    expect(window.location.search).toBe('?q=java');
    expect(screen.getByRole('navigation', { name: 'Catalog pagination' })).toBeInTheDocument();
  });

  it('restores a category from a URL and can clear an unavailable category', async () => {
    window.history.replaceState({}, '', '/?category=Missing');
    await renderApp();
    expect(screen.getByLabelText('Filter by category')).toHaveValue('Missing');
    expect(screen.getByText(/No videos match this category/)).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Filter by category'), { target: { value: '' } });
    expect(screen.getByRole('button', { name: /Video tutorial/ })).toBeInTheDocument();
  });

  it('hides Google login when disabled and shows the normal form', async () => {
    window.history.replaceState({}, '', '/login');
    await renderApp();
    expect(screen.queryByRole('link', { name: 'Continue with Google' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument();
  });

  it('shows Google login when configured and handles a failed callback', async () => {
    window.history.replaceState({}, '', '/login?oauth=failed');
    jest.mocked(getGoogleLoginStatus).mockResolvedValue({ data: { enabled: true } } as never);
    await renderApp();
    expect(await screen.findByRole('link', { name: 'Continue with Google' }))
      .toHaveAttribute('href', '/api/oauth2/authorization/google');
    expect(screen.getByText(/Google sign-in could not be completed/)).toBeInTheDocument();
  });

  it('restores a server session on a private-page refresh without showing login', async () => {
    window.history.replaceState({}, '', '/studio');
    jest.mocked(getCurrentUser).mockResolvedValue({
      data: { email: 'creator@example.com', publicName: 'creator-1' },
    } as never);
    await renderApp();
    expect(screen.getByTestId('studio')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Welcome back' })).not.toBeInTheDocument();
    expect(login).not.toHaveBeenCalled();
    expect(window.sessionStorage.length).toBe(0);
    expect(window.localStorage.length).toBe(0);
  });

  it('waits for the initial session check before redirecting a private page', async () => {
    window.history.replaceState({}, '', '/studio');
    let finish!: (value: never) => void;
    jest.mocked(getCurrentUser).mockReturnValue(
      new Promise((resolve) => {
        finish = resolve;
      })
    );
    render(<App />);
    expect(screen.getByText('Checking session...')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/studio');
    await act(async () => {
      finish({ data: { email: 'creator@example.com' } } as never);
    });
    expect(screen.getByTestId('studio')).toBeInTheDocument();
  });

  it('keeps network errors distinct from an absent session', async () => {
    window.history.replaceState({}, '', '/profile');
    jest.mocked(getCurrentUser).mockRejectedValue(new Error('offline'));
    await renderApp();
    expect(screen.getByRole('alert')).toHaveTextContent('Could not check your session');
    expect(window.location.pathname).toBe('/profile');
    expect(screen.queryByRole('heading', { name: 'Welcome back' })).not.toBeInTheDocument();
  });

  it('returns to login when a protected API request reports an expired session', async () => {
    window.history.replaceState({}, '', '/studio');
    jest.mocked(getCurrentUser).mockResolvedValue({ data: { email: 'creator@example.com' } } as never);
    await renderApp();
    act(() => {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    });
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });

  it('keeps the user signed in when the server could not invalidate the session', async () => {
    window.history.replaceState({}, '', '/studio');
    jest.mocked(getCurrentUser).mockResolvedValue({ data: { email: 'creator@example.com' } } as never);
    jest.mocked(logout).mockRejectedValue(new Error('offline'));
    await renderApp();
    fireEvent.click(screen.getByRole('button', { name: 'Log out' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Could not log out');
    expect(screen.getByTestId('studio')).toBeInTheDocument();
  });

  it('lists catalog and opens a shareable video URL', async () => {
    await renderApp();
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(window.location.pathname).toBe('/watch/7');
    expect(screen.getByRole('heading', { name: 'Video tutorial' })).toBeInTheDocument();
    expect(screen.getByTestId('video-extras')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /Back to explore/ }));
    expect(window.location.pathname).toBe('/');
  });

  const catalog = Array.from({ length: 25 }, (_, index) => ({
    ...video, id: String(index + 1), title: 'Catalog video ' + String(index + 1).padStart(2, '0'),
  }));

  function mockCatalog(videos = catalog) {
    jest.mocked(useAllVideos).mockReturnValue({ loading: 'success', value: videos, message: '' });
  }

  it('paginates a multi-screen catalog without losing or duplicating videos', async () => {
    mockCatalog();
    await renderApp();
    const seen: string[] = [];
    const readTitles = () => Array.from(document.querySelectorAll('.video-card strong'), el => el.textContent ?? '');
    expect(readTitles()).toEqual(catalog.slice(0, 12).map(v => v.title));
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    seen.push(...readTitles());
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(window.location.search).toBe('?page=2');
    expect(screen.getByRole('button', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    expect(readTitles()).toEqual(catalog.slice(12, 24).map(v => v.title));
    seen.push(...readTitles());
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
    expect(readTitles()).toEqual([catalog[24].title]);
    seen.push(...readTitles());
    expect(seen).toEqual(catalog.map(v => v.title));
    expect(new Set(seen).size).toBe(25);
    fireEvent.click(screen.getByRole('button', { name: 'Previous' }));
    expect(readTitles()).toEqual(catalog.slice(12, 24).map(v => v.title));
    fireEvent.click(screen.getByRole('button', { name: 'Page 1' }));
    expect(window.location.search).toBe('');
    expect(readTitles()).toEqual(catalog.slice(0, 12).map(v => v.title));
  });

  it('restores a shareable catalog page and resets pagination for a new search', async () => {
    window.history.replaceState({}, '', '/?q=java&page=2');
    mockCatalog();
    await renderApp();
    expect(screen.getByRole('button', { name: /Catalog video 13/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Catalog video 01/ })).not.toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'spring' } });
    expect(window.location.search).toBe('?q=spring');
    expect(screen.getByRole('button', { name: /Catalog video 01/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(window.location.search).toBe('?q=spring&page=2');
    expect(jest.mocked(useAllVideos)).toHaveBeenLastCalledWith('spring');
  });

  it.each(['0', '-1', '1.5', 'not-a-number', 'Infinity', '9007199254740992'])(
    'handles invalid page %s without an empty catalog', async page => {
      window.history.replaceState({}, '', '/?page=' + page);
      mockCatalog();
      await renderApp();
      expect(screen.getByRole('button', { name: 'Page 1' })).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('button', { name: /Catalog video 01/ })).toBeInTheDocument();
    }
  );

  it('clamps a page beyond the available catalog to the last page', async () => {
    window.history.replaceState({}, '', '/?page=99');
    mockCatalog();
    await renderApp();
    expect(screen.getByRole('button', { name: 'Page 3' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: /Catalog video 25/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('does not show pagination for a single page or empty results', async () => {
    mockCatalog(catalog.slice(0, 12));
    const rendered = await renderApp();
    expect(screen.queryByRole('navigation', { name: 'Catalog pagination' })).not.toBeInTheDocument();
    mockCatalog([]);
    rendered.rerender(<App />);
    expect(screen.queryByRole('navigation', { name: 'Catalog pagination' })).not.toBeInTheDocument();
    expect(screen.getByText(/No videos yet/)).toBeInTheDocument();
  });

  it('keeps the page button window bounded for larger catalogs', async () => {
    window.history.replaceState({}, '', '/?page=7');
    mockCatalog(Array.from({ length: 120 }, (_, index) => ({ ...video, id: String(index), title: 'Large ' + index })));
    await renderApp();
    expect(screen.getByRole('button', { name: 'Page 5' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 9' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Page 1' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Page 7' })).toHaveAttribute('aria-current', 'page');
  });

  it('exposes an accessible navigation landmark and skips directly to the main content', async () => {
    await renderApp();
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(nav.querySelectorAll('a')).toHaveLength(8);
    for (const name of ['Home', 'My profile', 'Upload video', 'My videos', 'My video lists', 'ProTube Studio']) {
      expect(screen.getByRole('link', { name, exact: true })).toBeInTheDocument();
    }
    const main = screen.getByRole('main');
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    expect(skip).toHaveAttribute('href', '#main-content');
    fireEvent.click(skip);
    expect(main).toHaveFocus();
    expect(window.location.hash).toBe('');
  });

  it('search keystrokes do not create browser history entries', async () => {
    await renderApp();
    const initialHistoryLength = window.history.length;
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft' } });
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'minecraft tutorial' } });
    expect(window.history.length).toBe(initialHistoryLength);
  });

  it('shows a clicked video immediately even if the catalog is being fetched again', async () => {
    await renderApp();
    jest.mocked(useAllVideos).mockReturnValue({ loading: 'loading', value: [], message: '' });
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(screen.getByRole('heading', { name: video.title })).toBeInTheDocument();
    expect(screen.getByTestId('video-extras')).toBeInTheDocument();
  });

  it('keeps the search text across playback, authentication and private pages', async () => {
    window.history.replaceState({}, '', '/?q=java');
    await renderApp();
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    fireEvent.click(screen.getByRole('link', { name: /My profile/ }));
    await logIn();
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[0]);
    await screen.findByRole('link', { name: /Log in \/ Sign up/ });
    expect(screen.getByLabelText('Search videos')).toHaveValue('java');
    await waitFor(() => expect(window.location.search).toBe('?q=java'));
    fireEvent.click(screen.getByRole('link', { name: 'ProTube home' }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('');
  });

  it('keeps the upload draft while visiting another page and clears it after publishing', async () => {
    window.history.replaceState({}, '', '/upload');
    await renderApp();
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

  it('displays a not-found page for an unknown video', async () => {
    window.history.replaceState({}, '', '/watch/999999');
    await renderApp();
    expect(screen.getByRole('heading', { name: 'Video not found' })).toBeInTheDocument();
  });

  it('displays a not-found page for unknown URL', async () => {
    window.history.replaceState({}, '', '/something-missing');
    await renderApp();
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });

  it('requires login without a server session and returns to destination', async () => {
    window.history.replaceState({}, '', '/studio');
    await renderApp();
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
    jest.mocked(login).mockRejectedValue(
      Object.assign(new Error('Unauthorized'), {
        isAxiosError: true,
        response: { status: 401, data: {} },
      })
    );
    await renderApp();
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
    async (path) => {
      window.history.replaceState({}, '', path);
      await renderApp();
      expect(window.location.pathname).toBe('/login');
      expect(screen.getByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
      expect(useAllVideos).not.toHaveBeenCalled();
      expect(getMyVideos).not.toHaveBeenCalled();
    }
  );

  it('keeps the private destination when switching from login to registration', async () => {
    window.history.replaceState({}, '', '/upload');
    await renderApp();
    fireEvent.click(screen.getByRole('link', { name: 'Sign up' }));
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'creator_123' } });
    fireEvent.change(screen.getByLabelText('Email address'), { target: { value: 'creator@example.com' } });
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'longpassword' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
    await screen.findByRole('heading', { name: 'Upload video' });
    expect(register).toHaveBeenCalledWith('creator@example.com', 'longpassword', 'creator_123');
    expect(window.location.pathname).toBe('/upload');
    expect(screen.getByRole('link', { name: /Upload video/ })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: /Home/ })).not.toHaveAttribute('aria-current');
  });

  it('restores a search from the URL and preserves it when returning from a video', async () => {
    window.history.replaceState({}, '', '/?q=java%20tutorial');
    await renderApp();
    expect(screen.getByLabelText('Search videos')).toHaveValue('java tutorial');
    expect(useAllVideos).toHaveBeenLastCalledWith('java tutorial');
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(useAllVideos).toHaveBeenLastCalledWith();
    fireEvent.click(screen.getByRole('link', { name: /Back to explore/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('java tutorial');
  });

  it('reacts to browser back and forward navigation', async () => {
    await renderApp();
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    act(() => window.history.back());
    await screen.findByRole('heading', { name: /Explore videos/ });
    act(() => window.history.forward());
    await screen.findByRole('heading', { name: video.title });
  });

  it('opens a creator route with a decoded parameter', async () => {
    window.history.replaceState({}, '', '/users/creator%40example.com');
    await renderApp();
    expect(screen.getByText('Public creator: creator@example.com')).toBeInTheDocument();
    expect(useAllVideos).not.toHaveBeenCalled();
  });

  it('opens a public video directly, reports playback errors, and links to its creator', async () => {
    window.history.replaceState({}, '', '/watch/7');
    const { container } = await renderApp();
    expect(screen.getByRole('heading', { name: video.title })).toBeInTheDocument();
    fireEvent.error(container.querySelector('video')!);
    expect(screen.getByRole('alert')).toHaveTextContent('This video could not be played');
    fireEvent.click(screen.getByRole('button', { name: video.channel }));
    expect(window.location.pathname).toBe('/users/creator%40example.com');
  });

  it('searches from another page and clears the query through Home', async () => {
    window.history.replaceState({}, '', '/watch/7');
    await renderApp();
    fireEvent.change(screen.getByLabelText('Search videos'), { target: { value: 'java' } });
    expect(window.location.pathname).toBe('/');
    expect(window.location.search).toBe('?q=java');
    fireEvent.click(screen.getByRole('link', { name: /Home/ }));
    expect(screen.getByLabelText('Search videos')).toHaveValue('');
  });

  it('uploads metadata and file, then opens the private library', async () => {
    window.history.replaceState({}, '', '/upload');
    jest.mocked(getMyVideos).mockResolvedValue({ data: [video] } as never);
    await renderApp();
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
    const [form] = jest.mocked(uploadVideo).mock.calls[0];
    expect(form.get('file')).toBe(file);
    expect(form.get('title')).toBe('New video');
    expect(form.get('description')).toBe('Description');
    expect(form.get('category')).toBe('Education');
    expect(form.get('tags')).toBe('java,tutorial');
    fireEvent.click(screen.getByRole('button', { name: /Video tutorial/ }));
    expect(window.location.pathname).toBe('/watch/7');
  });

  it('validates tags before uploading and allows retry after a failed upload', async () => {
    window.history.replaceState({}, '', '/upload');
    jest.mocked(uploadVideo).mockRejectedValue(new Error('Offline'));
    await renderApp();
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
    await renderApp();
    await logIn();
    expect(screen.getByText('Profile editor')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Log out' })[source === 'header' ? 0 : 1]);
    await waitFor(() => expect(window.location.pathname).toBe('/'));
    expect(await screen.findByRole('link', { name: /Log in \/ Sign up/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('link', { name: /My videos/ }));
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument();
  });
});
