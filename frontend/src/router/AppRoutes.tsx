import { Route, Routes } from 'react-router-dom';
import { MainLayout } from '../layouts/MainLayout';
import { ProfilePage } from '../pages/ProfilePage';
import { AuthPage } from '../pages/AuthPage';
import { CreatorPage } from '../pages/CreatorPage';
import { VideosPage } from '../pages/VideosPage';
import { MyVideosPage } from '../pages/MyVideosPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { UploadVideoPage } from '../pages/UploadVideoPage';
import { StudioPage } from '../pages/StudioPage';
import { VideoDetailPage } from '../pages/VideoDetailPage';
import { LibraryPage } from '../pages/LibraryPage';
import { RequireAuth } from './RequireAuth';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="/register" element={<AuthPage registerMode />} />
      <Route element={<MainLayout />}>
        <Route index element={<VideosPage />} />
        <Route path="/watch/:id" element={<VideoDetailPage />} />
        <Route path="/users/:creator" element={<CreatorPage />} />
        <Route element={<RequireAuth />}>
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/upload" element={<UploadVideoPage />} />
          <Route path="/my-videos" element={<MyVideosPage />} />
          <Route path="/studio" element={<StudioPage />} />
          <Route path="/library" element={<LibraryPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
