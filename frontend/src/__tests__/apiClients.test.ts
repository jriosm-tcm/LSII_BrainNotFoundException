import { api } from '../api/client';
import {
  getVideos,
  getMyVideos,
  editVideo,
  uploadVideo,
  getVideoStats,
  trackVideoOpen,
  getCreatorVideoStats,
  uploadVideoThumbnail,
} from '../api/videos';
import { register, login, logout, getCurrentUser } from '../api/auth';
import { getProfile, getPublicProfile, updateProfile, uploadAvatar } from '../api/profile';
import { getComments, getLikes, getAllLikes, postComment, postReply, toggleLike } from '../api/comments';

jest.mock('../api/client', () => ({
  api: { get: jest.fn(), post: jest.fn(), put: jest.fn() },
  videoPath: (id: string) => '/videos/' + encodeURIComponent(id),
}));

describe('typed cookie-authenticated API client contracts (US-01 to US-11)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the appropriate catalog and backend search endpoints', () => {
    getVideos();
    expect(api.get).toHaveBeenLastCalledWith('/videos', { params: undefined, signal: undefined });
    getVideos('  java  ');
    expect(api.get).toHaveBeenLastCalledWith('/videos/search', { params: { q: 'java' }, signal: undefined });
  });

  it('uses the current cookie session for owner-only editing and analytics', () => {
    getMyVideos();
    expect(api.get).toHaveBeenLastCalledWith('/videos/mine');
    editVideo('42', 'New title', 'Description', ['java'], 'Education');
    expect(api.put).toHaveBeenCalledWith('/videos/42/metadata', {
      title: 'New title',
      description: 'Description',
      tags: ['java'],
      category: 'Education',
    });
    getCreatorVideoStats('42');
    expect(api.get).toHaveBeenLastCalledWith('/videos/42/stats/studio');
  });

  it('sends multipart uploads and thumbnails without an Authorization header', () => {
    const form = new FormData();
    uploadVideo(form);
    expect(api.post).toHaveBeenCalledWith('/videos/upload', form);
    const file = new File(['mock'], 'cover.webp', { type: 'image/webp' });
    uploadVideoThumbnail('42', file);
    const call = jest.mocked(api.post).mock.calls.at(-1)!;
    expect(call[0]).toBe('/videos/42/thumbnail');
    expect((call[1] as FormData).get('file')).toBe(file);
    expect(call[2]).toBeUndefined();
  });

  it('tracks public video statistics and account registration', () => {
    getVideoStats('4');
    expect(api.get).toHaveBeenCalledWith('/videos/4/stats');
    trackVideoOpen('4');
    expect(api.post).toHaveBeenCalledWith('/videos/4/stats/view');
    register('user@example.com', 'password123', 'user_123');
    expect(api.post).toHaveBeenCalledWith('/auth/register', { email: 'user@example.com', password: 'password123', username: 'user_123' });
  });

  it('logs in using form parameters and restores the session without storing credentials', () => {
    login(' user@example.com ', 'password123');
    const call = jest.mocked(api.post).mock.calls.at(-1)!;
    expect(call[0]).toBe('/auth/login');
    expect((call[1] as URLSearchParams).get('email')).toBe('user@example.com');
    expect((call[1] as URLSearchParams).get('password')).toBe('password123');
    expect(call[2]).toEqual({ headers: { 'Content-Type': 'application/x-www-form-urlencoded' } });
    const signal = new AbortController().signal;
    getCurrentUser(signal);
    expect(api.get).toHaveBeenCalledWith('/auth/me', { signal });
    logout();
    expect(api.post).toHaveBeenLastCalledWith('/auth/logout');
  });

  it('loads public/private profiles and sends profile updates with the current session', () => {
    getProfile();
    expect(api.get).toHaveBeenCalledWith('/profile/me');
    getPublicProfile('creator-1');
    expect(api.get).toHaveBeenCalledWith('/profile/creator-1');
    updateProfile({ username: 'user_123', description: 'Biography' });
    expect(api.put).toHaveBeenCalledWith('/profile/me', { username: 'user_123', description: 'Biography' });
    const avatar = new File(['image'], 'avatar.png', { type: 'image/png' });
    uploadAvatar(avatar);
    const call = jest.mocked(api.post).mock.calls.at(-1)!;
    expect(call[0]).toBe('/profile/me/avatar');
    expect((call[1] as FormData).get('file')).toBe(avatar);
  });

  it('handles comments, replies and likes with correct URLs', () => {
    getComments('8');
    expect(api.get).toHaveBeenCalledWith('/videos/8/comments');
    getLikes('8', 3);
    expect(api.get).toHaveBeenCalledWith('/videos/8/comments/3/likes');
    getAllLikes('8');
    expect(api.get).toHaveBeenCalledWith('/videos/8/comments/likes');
    postComment('8', 'Hello');
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments', { content: 'Hello' });
    postReply('8', 3, 'Reply');
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments/3/replies', { content: 'Reply' });
    toggleLike('8', 3);
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments/3/likes', {});
  });
});
