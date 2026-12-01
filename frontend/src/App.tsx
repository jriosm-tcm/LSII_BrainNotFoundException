import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Navigate, Route, Routes } from 'react-router-dom';
import VideosPage from './pages/VideosPage';
import ProfilePage from './pages/ProfilePage';
import VideoDetailPage from './pages/VideoDetailPage';
import UploadVideoPage from './pages/UploadVideoPage';
import MyVideosPage from './pages/MyVideosPage';
import Header from './components/Header';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import type { AuthSession } from './api/auth';
import { getProfile } from './api/profile';
import axios from 'axios';
import { persistSession, restoreSession } from './utils/authStorage';

function App() {
  const [session, setSession] = useState<AuthSession | null>(restoreSession);
  const [headerAvatar, setHeaderAvatar] = useState<string | null>(null);

  useEffect(() => {
    persistSession(session);
  }, [session]);

  useEffect(() => {
    if (!session) {
      return;
    }

    const remainingTime = Date.parse(session.expiresAt) - Date.now();

    if (!Number.isFinite(remainingTime) || remainingTime <= 0) {
      setSession(null);
      return;
    }

    const timeout = window.setTimeout(() => {
      setSession(null);
    }, remainingTime);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [session]);

  useEffect(() => {
    setHeaderAvatar(null);

    if (!session) {
      return;
    }

    const authorization = session.authorization;
    const controller = new AbortController();

    async function loadHeaderAvatar() {
      try {
        const profile = await getProfile(authorization, controller.signal);

        if (!controller.signal.aborted) {
          setHeaderAvatar((current) => current ?? profile.avatarUrl);
        }
      } catch (error) {
        if (controller.signal.aborted) {
          return;
        }

        if (
          axios.isAxiosError(error) &&
          (
            error.response?.status === 401 ||
            error.response?.status === 404
          )
        ) {
          setSession(null);
          return;
        }

        setHeaderAvatar((current) => current ?? '');
      }
    }

    void loadHeaderAvatar();

    return () => {
      controller.abort();
    };
  }, [session]);

  function handleLogout() {
    setSession(null);
    setHeaderAvatar(null);
  }

  function handleAvatarChange(avatarUrl: string) {
    setHeaderAvatar(avatarUrl);
  }

  return (
    <Router>
      <div className="protube-app" data-bs-theme="dark">
        <Header
          key={session?.email ?? 'guest'}
          email={session?.email ?? null}
          avatarUrl={headerAvatar ?? ''}
          onLogout={handleLogout}
        />

        <Routes>
          <Route path="/" element={<VideosPage />} />
          <Route path="/videos" element={<VideosPage />} />

          <Route path="/video/:id" element={<VideoDetailPage session={session} />} />

          <Route path="/login" element={<LoginPage onLogin={setSession} />} />

          <Route path="/register" element={<RegisterPage onLogin={setSession} />} />

          <Route
            path="/profile"
            element={
              session ? (
                <ProfilePage key={session.email} session={session} onAvatarChange={handleAvatarChange} />
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />

          <Route
            path="/upload"
            element={
              session ? <UploadVideoPage key={session.email} session={session} /> : <Navigate to="/login" replace />
            }
          />

          <Route
            path="/my-videos"
            element={
              session ? <MyVideosPage key={session.email} session={session} /> : <Navigate to="/login" replace />
            }
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
