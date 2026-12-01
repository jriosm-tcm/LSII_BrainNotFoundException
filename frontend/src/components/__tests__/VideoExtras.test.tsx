import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { VideoExtras } from '../VideoExtras';
import { getComments, postComment, postReply, getAllLikes, toggleLike } from '../../api/comments';
import { getVideoStats, editVideo } from '../../api/videos';

jest.mock('../../api/comments', () => ({
  getComments: jest.fn(), postComment: jest.fn(), postReply: jest.fn(),
  getAllLikes: jest.fn(), toggleLike: jest.fn(),
}));
jest.mock('../../api/videos', () => ({
  getVideoStats: jest.fn(), editVideo: jest.fn(),
}));

const auth = { email: 'creator@example.com', header: 'Basic example' };
const video = {
  id: '10', title: 'Video', description: 'Description',
  channel: auth.email, thumbnailUrl: '', videoUrl: '/media/10.mp4',
  category: 'Other', tags: [],
};
const parent = {
  id: 1, author: auth.email, content: 'Parent comment',
  createdAt: '2026-12-01T10:00:00Z', parentId: null,
};
const child = {
  id: 2, author: 'viewer@example.com', content: 'Reply below parent',
  createdAt: '2026-12-01T10:01:00Z', parentId: 1,
};

describe('comments and video details (US-07, US-09, US-10)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getComments).mockResolvedValue({ data: [parent, child] } as never);
    jest.mocked(getVideoStats).mockResolvedValue({ data: { views: 10, comments: 2 } } as never);
    jest.mocked(getAllLikes).mockResolvedValue({ data: { 1: 0, 2: 0 } } as never);
    jest.mocked(postReply).mockResolvedValue({
      data: { ...child, id: 3, content: 'New reply', parentId: 1 },
    } as never);
    jest.mocked(postComment).mockResolvedValue({
      data: { ...parent, id: 4, content: 'New comment' },
    } as never);
    jest.mocked(toggleLike).mockResolvedValue({ data: { likes: 1, liked: true } } as never);
    jest.mocked(editVideo).mockResolvedValue({ data: {} } as never);
  });

  it('nests replies under parent comments', async () => {
    render(<VideoExtras video={video} auth={auth} onUpdated={jest.fn()} />);
    const reply = await screen.findByText('Reply below parent');
    expect(reply.closest('article')).toHaveClass('comment-reply');
    expect(screen.getByText('Parent comment')).toBeInTheDocument();
    expect(screen.getByText('10 views · 2 comments')).toBeInTheDocument();
  });

  it('posts comments and replies, keeping the correct parent ID', async () => {
    render(<VideoExtras video={video} auth={auth} onUpdated={jest.fn()} />);
    await screen.findByText('Parent comment');
    fireEvent.change(screen.getByLabelText('Write a comment'), {
      target: { value: 'New comment' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Post comment' }));
    await waitFor(() => expect(postComment).toHaveBeenCalledWith(
      '10', 'New comment', auth.header,
    ));
    fireEvent.click(screen.getAllByRole('button', { name: 'Reply' })[0]);
    fireEvent.change(screen.getByLabelText('Reply to ' + auth.email), {
      target: { value: 'New reply' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Post reply' }));
    await waitFor(() => expect(postReply).toHaveBeenCalledWith(
      '10', 1, 'New reply', auth.header,
    ));
  });

  it('allows authenticated visitors to like comments', async () => {
    render(<VideoExtras video={video} auth={auth} onUpdated={jest.fn()} />);
    await screen.findByText('Parent comment');
    fireEvent.click(screen.getAllByRole('button', { name: 'Like (0)' })[0]);
    await waitFor(() => expect(toggleLike).toHaveBeenCalledWith('10', 1, auth.header));
    expect(await screen.findByRole('button', { name: 'Like (1)' })).toBeInTheDocument();
  });

  it('prevents anonymous visitors from posting', async () => {
    render(<VideoExtras video={video} auth={null} onUpdated={jest.fn()} />);
    expect(await screen.findByText('Log in to comment.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Write a comment')).not.toBeInTheDocument();
  });

  it('updates video title for owner', async () => {
    const onUpdated = jest.fn();
    render(<VideoExtras video={video} auth={auth} onUpdated={onUpdated} />);
    fireEvent.click(screen.getByRole('button', { name: 'Edit video details' }));
    fireEvent.change(screen.getByLabelText('Edit video title'), {
      target: { value: 'Updated video' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(editVideo).toHaveBeenCalledWith(
      '10', 'Updated video', 'Description', auth.header,
    ));
    expect(onUpdated).toHaveBeenCalledWith({ ...video, title: 'Updated video' });
  });
});
