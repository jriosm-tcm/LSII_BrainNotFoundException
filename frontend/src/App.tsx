import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';
import { ProfileEditor } from './components/ProfileEditor';
import { CreatorStudio } from './components/CreatorStudio';
import { PublicProfile } from './components/PublicProfile';
import { VideoExtras } from './components/VideoExtras';
import { useAllVideos } from './useAllVideos';
import type { Video, Auth } from './types';
import { register, getCurrentUser } from './api/auth';
import { uploadVideo, trackVideoOpen, getMyVideos } from './api/videos';
import { getEnv } from './utils/Env';
import { getProfile } from './api/profile';

const mediaUrl = (path: string) => path ? new URL(path, new URL(getEnv().MEDIA_BASE_URL + '/', window.location.origin)).toString() : '';
const decodedPathSegment = (segment: string) => { try { return decodeURIComponent(segment); } catch { return ''; } };

function App() {
  const [route, setRoute] = useState(window.location.pathname);
  const [query, setQuery] = useState('');
  const { loading, message, value } = useAllVideos(route.startsWith('/watch/') ? '' : query);
  const [selected, setSelected] = useState<Video | null>(null);
  const [playbackError, setPlaybackError] = useState(false);
  const [brokenThumbnails, setBrokenThumbnails] = useState<string[]>([]);


  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [auth, setAuth] = useState<Auth | null>(null);
  const [headerAvatar, setHeaderAvatar] = useState('');
  useEffect(() => {
    if (!auth) { setHeaderAvatar(''); return; }
    let active = true;
    getProfile(auth.header).then(response => {
      if (active) setHeaderAvatar(response.data.avatarUrl || '');
    }).catch(() => { if (active) setHeaderAvatar(''); });
    return () => { active = false; };
  }, [auth]);
  const [authMessage, setAuthMessage] = useState('');
  const registerMode = route === '/register';
  const privateRoute = ['/profile', '/upload', '/my-videos', '/studio'].includes(route);
  const watchId = route.startsWith('/watch/') ? route.slice('/watch/'.length) : null;
  const watchedVideo = watchId
    ? (selected?.id === watchId ? selected : value.find(video => video.id === watchId) ?? null)
    : null;
  const profileEmail = route.startsWith('/users/') ? route.slice('/users/'.length) : null;
  const navigate = (path: string) => { window.history.pushState({}, '', path); setRoute(path); setAuthMessage('');  };
  useEffect(() => { const onPopState = () => setRoute(window.location.pathname); window.addEventListener('popstate', onPopState); return () => window.removeEventListener('popstate', onPopState); }, []);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadCategory, setUploadCategory] = useState('Other');
  const [uploadTags, setUploadTags] = useState('');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadMessage, setUploadMessage] = useState('');
  const [myVideos, setMyVideos] = useState<Video[]>([]);
  const [myVideosMessage, setMyVideosMessage] = useState('');
  useEffect(() => {
    if (route !== '/my-videos' || !auth) return;
    getMyVideos(auth.header).then(response => { setMyVideos(response.data); setMyVideosMessage(''); })
      .catch(() => setMyVideosMessage('Could not load your videos'));
  }, [route, auth]);

  const authenticate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthMessage('');
    const bytes = new TextEncoder().encode(email + ':' + password);
    const header = 'Basic ' + btoa(Array.from(bytes, b => String.fromCharCode(b)).join(''));
    try {
      if (registerMode) await register(email, password);
      const response = await getCurrentUser(header);
      setAuth({ email: response.data.email, publicName: response.data.publicName, header });
      setPassword('');
      navigate(privateRoute ? route : '/');
    } catch (error) {
      setAuthMessage(axios.isAxiosError(error)
        ? (error.response?.data?.error || (error.response?.status === 401 ? 'Invalid email or password' : 'Unable to authenticate'))
        : 'Unable to authenticate');
    }
  };

  const upload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth || !uploadFile) return;
    setUploadMessage('Uploading...');
    const form = new FormData();
    form.append('file', uploadFile);
    form.append('title', uploadTitle);
    form.append('description', uploadDescription);
    form.append('category', uploadCategory);
    const tags = uploadTags.split(',').map(tag => tag.trim()).filter(Boolean);
    if (tags.length > 10 || tags.some(tag => tag.length > 30)) {
      setUploadMessage('Add up to 10 tags, each with a maximum of 30 characters.');
      return;
    }
    form.append('tags', tags.join(','));
    try {
      await uploadVideo(form, auth.header);
      setUploadMessage('Video uploaded successfully.');
      setUploadTitle('');
      setUploadDescription('');
      setUploadCategory('Other');
      setUploadTags('');
      setUploadFile(null);
      navigate('/my-videos');
    } catch (error) {
      setUploadMessage(axios.isAxiosError(error)
        ? (error.response?.data?.error || 'Upload failed') : 'Upload failed');
    }
  };

  const openVideo = (video: Video) => {
    void trackVideoOpen(video.id).catch(() => {});
    setPlaybackError(false);
    setSelected(video);
    navigate('/watch/' + encodeURIComponent(video.id));
  };

  const openProfile = (creator: string) => {
    setSelected(null);
    navigate('/users/' + encodeURIComponent(creator));
  };

  if (route === '/login' || route === '/register' || (privateRoute && !auth)) return <main className="auth-page">
    <header className="auth-topbar"><button type="button" className="brand" onClick={() => navigate('/')}>
      <span className="brand-symbol">▶</span><span>Pro<span className="brand-accent">Tube</span></span>
    </button><button type="button" className="back-button" onClick={() => navigate('/')}>← Back to videos</button></header>
    <section className="auth-card" aria-label={registerMode ? 'Registration' : 'Login'}>
      <span className="eyebrow">WELCOME TO PROTUBE</span>
      <h1>{registerMode ? 'Create your account' : 'Welcome back'}</h1>
      <p>{registerMode ? 'Join ProTube and start sharing your videos.' : privateRoute ? 'Log in to continue to your private page.' : 'Log in to your account to continue.'}</p>
      <form onSubmit={authenticate} className="auth-form">
        <label htmlFor="auth-email">Email address</label>
        <input id="auth-email" type="email" placeholder="you@example.com" autoComplete="username"
          value={email} onChange={e => setEmail(e.target.value)} required />
        <label htmlFor="auth-password">Password</label>
        <input id="auth-password" type="password" placeholder={registerMode ? 'At least 8 characters' : 'Your password'}
          minLength={registerMode ? 8 : undefined} autoComplete={registerMode ? 'new-password' : 'current-password'}
          value={password} onChange={e => setPassword(e.target.value)} required />
        {authMessage && <p role="alert" className="auth-error">{authMessage}</p>}
        <button type="submit" className="auth-submit">{registerMode ? 'Create account' : 'Log in'}</button>
      </form>
      <p className="auth-switch">{registerMode ? 'Already have an account?' : "Don't have an account?"} <button type="button" onClick={() => navigate(registerMode ? '/login' : '/register')}>{registerMode ? 'Log in' : 'Sign up'}</button></p>
    </section>
  </main>;

  return <main className="App">
    <header className="site-header">
      <button type="button" className="brand" onClick={() => { navigate('/'); setSelected(null); setQuery(''); }} aria-label="ProTube home">
        <span className="brand-symbol">▶</span><span>Pro<span className="brand-accent">Tube</span></span>
      </button>
      <div className="header-search"><span aria-hidden="true">⌕</span>
        <input className="search-field" type="search" value={query}
          onChange={event => { setQuery(event.target.value); setSelected(null); if (route !== '/') navigate('/'); }}
          placeholder="Search videos, creators..." aria-label="Search videos" />
      </div>
      <div className="header-actions">
        {auth && <span className="user-chip">{headerAvatar ? <img className="header-avatar" src={headerAvatar.startsWith('/api/') ? getEnv().API_BASE_URL.slice(0, -4) + headerAvatar : headerAvatar} alt="Your profile picture" onError={() => setHeaderAvatar('')} /> : auth.email.slice(0, 1).toUpperCase()}</span>}
        <button type="button" className="account-toggle" onClick={() => navigate(auth ? '/profile' : '/login')}>
          {auth ? 'My account' : 'Log in / Sign up'} <span aria-hidden="true">⌄</span>
        </button>
        {auth && <button type="button" className="secondary-button"
          onClick={() => { setAuth(null); setHeaderAvatar(''); navigate('/'); }}>
          Log out
        </button>}
      </div>
    </header>
    <div className="app-layout">
      <aside className="sidebar" aria-label="Navigation">
        <p className="sidebar-label">DISCOVER</p>
        <button className="nav-item active" type="button" onClick={() => { navigate('/'); setSelected(null); setQuery(''); }}>⌂ <span>Home</span></button>
        <div className="sidebar-divider" />
        <p className="sidebar-label">YOUR SPACE</p>
        <button className="nav-item" type="button" onClick={() => navigate(auth ? '/profile' : '/login')}>◉ <span>My profile</span></button>
        <button className="nav-item" type="button" onClick={() => navigate(auth ? '/upload' : '/login')}>＋ <span>Upload video</span></button>
        <button className="nav-item" type="button" onClick={() => navigate(auth ? '/my-videos' : '/login')}>▣ <span>My videos</span></button>
        <button className={route === '/studio' ? "nav-item active" : "nav-item"} type="button" onClick={() => navigate(auth ? '/studio' : '/login')}>▥ <span>ProTube Studio</span></button>
        <div className="sidebar-footer">ProTube · Video platform</div>
      </aside>
      <div className="content-area">
        {route === '/studio' && auth && <CreatorStudio auth={auth} />}
        {profileEmail && <PublicProfile email={decodedPathSegment(profileEmail)} onWatch={openVideo} />}
        {route === '/profile' && auth && <section className="dashboard-page">
          <span className="eyebrow">YOUR SPACE</span><h1>My profile</h1>
          <p className="dashboard-subtitle">Manage your public profile and picture.</p>
          <div className="dashboard-card"><p className="signed-in">Signed in as <strong>{auth.email}</strong></p>
            <ProfileEditor auth={auth} onAvatarChange={setHeaderAvatar} />
            <button type="button" className="secondary-button" onClick={() => { setAuth(null); navigate('/'); }}>Log out</button>
          </div>
        </section>}
        {route === '/upload' && auth && <section className="dashboard-page">
          <span className="eyebrow">CREATOR STUDIO</span><h1>Upload video</h1>
          <p className="dashboard-subtitle">Share something new with your audience.</p>
          <div className="dashboard-card"><form onSubmit={upload} className="upload-form">
            <label htmlFor="video-title">Title</label>
            <input id="video-title" placeholder="Give your video a title" required maxLength={200}
              value={uploadTitle} onChange={e => setUploadTitle(e.target.value)} />
            <label htmlFor="video-description">Description</label>
            <textarea id="video-description" placeholder="What's your video about?" maxLength={5000}
              value={uploadDescription} onChange={e => setUploadDescription(e.target.value)} />
            <label htmlFor="video-category">Category</label>
            <select id="video-category" value={uploadCategory} onChange={event => setUploadCategory(event.target.value)}>
              {['Other', 'Gaming', 'Music', 'Education', 'Technology', 'Entertainment', 'Sports', 'News', 'Lifestyle', 'Science'].map(option =>
                <option key={option} value={option}>{option}</option>)}
            </select>
            <label htmlFor="video-tags">Tags (comma-separated, maximum 10)</label>
            <input id="video-tags" placeholder="tutorial, gaming, guide" value={uploadTags}
              onChange={event => setUploadTags(event.target.value)} />
            <label htmlFor="video-file">Video file (MP4, up to 100 MB)</label>
            <input id="video-file" type="file" accept=".mp4,video/mp4" required
              onChange={e => setUploadFile(e.target.files?.[0] ?? null)} />
            <button type="submit" disabled={!uploadFile}>Publish video</button>
            {uploadMessage && <p role="status">{uploadMessage}</p>}
          </form></div>
        </section>}
        {route === '/my-videos' && auth && <section className="dashboard-page">
          <span className="eyebrow">CREATOR STUDIO</span><h1>My videos</h1>
          <p className="dashboard-subtitle">All the videos you've uploaded.</p>
          {myVideosMessage && <p role="alert">{myVideosMessage}</p>}
          {!myVideosMessage && myVideos.length === 0 && <p className="empty-state">You haven't uploaded any videos yet.</p>}
          <section className="video-grid">
            {myVideos.map(video => <button type="button" className="video-card" key={video.id}
              onClick={() => openVideo(video)}>
              {video.thumbnailUrl ? <img src={mediaUrl(video.thumbnailUrl)} alt="" /> : <div className="placeholder">▶</div>}
              <div className="video-card-info"><span className="creator-avatar">{video.channel[0]?.toUpperCase()}</span>
                <div className="video-card-text"><strong>{video.title}</strong><span>{video.channel}</span></div></div>
            </button>)}
          </section>
          <button type="button" className="studio-link" onClick={() => navigate('/upload')}>＋ Upload another video</button>
        </section>}
        {(route === '/' || watchId !== null) && <>
        {loading === 'loading' && <p className="loading-state">Loading videos...</p>}
        {loading === 'error' && <p role="alert">{message}</p>}
        {route === '/' && loading === 'success' && value.length === 0 && !query.trim() && <p className="empty-state">No videos yet. Upload your first video to get started.</p>}
        {watchId !== null && loading === 'success' && !watchedVideo && <section className="dashboard-page not-found-page">
          <h1>Video not found</h1>
          <p className="dashboard-subtitle">This video does not exist or is no longer available.</p>
          <button type="button" className="studio-link" onClick={() => navigate('/')}>← Back to explore</button>
        </section>}
        {watchId !== null && watchedVideo ? <section className="player-section">
          <button type="button" className="back-button" onClick={() => { setSelected(null); navigate('/'); }}>← Back to explore</button>
          <video key={watchedVideo.id} controls autoPlay poster={mediaUrl(watchedVideo.thumbnailUrl)}
            src={mediaUrl(watchedVideo.videoUrl)} onError={() => setPlaybackError(true)} />
          {playbackError && <p role="alert">This video could not be played. Check the MP4 file and its codec.</p>}
          <h1 className="watch-title">{watchedVideo.title}</h1>
          <p className="watch-creator"><span className="creator-avatar">{watchedVideo.channel.slice(0, 1).toUpperCase()}</span>
            <button type="button" className="creator-link" onClick={() => openProfile(watchedVideo.channel)}>{watchedVideo.channel}</button></p>
          <p className="video-category">Category: {watchedVideo.category || 'Other'}</p>
          <p className="watch-description">{watchedVideo.description}</p>
          {(watchedVideo.tags ?? []).length > 0 && <div className="video-tags" aria-label="Video tags">
            {(watchedVideo.tags ?? []).map(tag => <span className="video-tag" key={tag}>#{tag}</span>)}
          </div>}
          <VideoExtras video={watchedVideo} auth={auth} onUpdated={setSelected} onOpenProfile={openProfile} />
        </section> : route === '/' ? <>
          <div className="discover-heading"><div><span className="eyebrow">PROTUBE DISCOVER</span><h1>Explore videos<span className="heading-dot">.</span></h1><p>Watch what creators are sharing.</p></div><span className="live-pill"><span className="live-dot"/> DISCOVER</span></div>
          <div className="catalog-toolbar"><span className="section-title">Latest uploads</span><p>{value.length} {value.length === 1 ? 'video' : 'videos'}</p></div>
          {loading === 'success' && query.trim() && value.length === 0 && <p className="empty-state">No videos match your search. Try a different term.</p>}
          <section className="video-grid" aria-label="Available videos">
            {value.map(video => <button type="button" className="video-card" key={video.id} onClick={() => openVideo(video)}>
              {video.thumbnailUrl && !brokenThumbnails.includes(video.id)
                ? <img src={mediaUrl(video.thumbnailUrl)} alt="" loading="lazy"
                    onError={() => setBrokenThumbnails(current => current.includes(video.id) ? current : [...current, video.id])} />
                : <div className="placeholder" aria-hidden="true">▶</div>}
              <div className="video-card-info"><span className="creator-avatar">{video.channel.slice(0, 1).toUpperCase()}</span><div className="video-card-text"><strong>{video.title}</strong><span>{video.channel}</span></div></div>
            </button>)}
          </section>
        </> : null}
        </>}
        {!['/', '/profile', '/upload', '/my-videos', '/studio'].includes(route) && watchId === null && profileEmail === null && <section className="dashboard-page not-found-page">
          <h1>Page not found</h1><p className="dashboard-subtitle">The page you requested does not exist.</p>
          <button type="button" className="studio-link" onClick={() => navigate('/')}>← Back to explore</button>
        </section>}
      </div>
    </div>
  </main>;
}

export default App;
