import { api } from '../api/client';
import { getVideos, getMyVideos, editVideo, uploadVideo, getVideoStats, trackVideoOpen,
  getCreatorVideoStats, uploadVideoThumbnail } from '../api/videos';
import { register, getCurrentUser } from '../api/auth';
import { getProfile, getPublicProfile, updateProfile, uploadAvatar } from '../api/profile';
import { getComments, getLikes, getAllLikes, postComment, postReply, toggleLike } from '../api/comments';

jest.mock('../api/client', () => ({
  api: { get: jest.fn(), post: jest.fn(), put: jest.fn() },
  authHeaders: (header: string) => ({ Authorization: header }),
  videoPath: (id: string) => '/videos/' + encodeURIComponent(id),
}));

const header = 'Basic example';

describe('typed API client contracts (US-01 to US-11)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the appropriate catalog and backend search endpoints', () => {
    getVideos();
    expect(api.get).toHaveBeenLastCalledWith('/videos', { params: undefined, signal: undefined });
    getVideos('  java  ');
    expect(api.get).toHaveBeenLastCalledWith('/videos/search', {
      params: { q: 'java' }, signal: undefined,
    });
  });

  it('protects owner-only editing and analytics with credentials', () => {
    getMyVideos(header);
    expect(api.get).toHaveBeenLastCalledWith('/videos/mine', {
      headers: { Authorization: header },
    });
    editVideo('42', 'New title', 'Description', header, ['java'], 'Education');
    expect(api.put).toHaveBeenCalledWith('/videos/42/metadata', {
      title: 'New title', description: 'Description', tags: ['java'], category: 'Education',
    }, { headers: { Authorization: header } });
    getCreatorVideoStats('42', header);
    expect(api.get).toHaveBeenLastCalledWith('/videos/42/stats/studio', {
      headers: { Authorization: header },
    });
  });

  it('sends multipart uploads and thumbnails with credentials', () => {
    const form = new FormData();
    uploadVideo(form, header);
    expect(api.post).toHaveBeenCalledWith('/videos/upload', form, {
      headers: { Authorization: header },
    });
    const file = new File(['mock'], 'cover.webp', { type: 'image/webp' });
    uploadVideoThumbnail('42', file, header);
    const calls = jest.mocked(api.post).mock.calls;
    const call = calls[calls.length - 1]!;
    expect(call[0]).toBe('/videos/42/thumbnail');
    expect(call[1]).toBeInstanceOf(FormData);
    expect((call[1] as FormData).get('file')).toBe(file);
    expect(call[2]).toEqual({ headers: { Authorization: header } });
  });

  it('tracks public video statistics and account registration', () => {
    getVideoStats('4');
    expect(api.get).toHaveBeenCalledWith('/videos/4/stats');
    trackVideoOpen('4');
    expect(api.post).toHaveBeenCalledWith('/videos/4/stats/view');
    register('user@example.com', 'password123');
    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      email: 'user@example.com', password: 'password123',
    });
    getCurrentUser(header);
    expect(api.get).toHaveBeenCalledWith('/auth/me', { headers: { Authorization: header } });
  });

  it('keeps public profiles public and requires auth for profile updates', () => {
    getPublicProfile('some+person@example.com');
    expect(api.get).toHaveBeenCalledWith('/profile/some%2Bperson%40example.com');
    getProfile(header);
    expect(api.get).toHaveBeenCalledWith('/profile/me', { headers: { Authorization: header } });
    const data = { description: 'My bio' };
    updateProfile(data, header);
    expect(api.put).toHaveBeenCalledWith('/profile/me', data, {
      headers: { Authorization: header },
    });
    const avatar = new File(['sample'], 'avatar.png', { type: 'image/png' });
    uploadAvatar(avatar, header);
    const calls = jest.mocked(api.post).mock.calls;
    const call = calls[calls.length - 1]!;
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
    postComment('8', 'Hello', header);
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments', { content: 'Hello' }, {
      headers: { Authorization: header },
    });
    postReply('8', 3, 'Reply', header);
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments/3/replies', {
      content: 'Reply',
    }, { headers: { Authorization: header } });
    toggleLike('8', 3, header);
    expect(api.post).toHaveBeenCalledWith('/videos/8/comments/3/likes', {}, {
      headers: { Authorization: header },
    });
  });
});
