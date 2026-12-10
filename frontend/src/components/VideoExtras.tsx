import { useEffect, useState } from 'react';
import { getComments, postComment as createComment, postReply, getAllLikes, getMyCommentLikes, toggleLike as updateLike } from '../api/comments';
import { getVideoStats, editVideo } from '../api/videos';
import type { Auth, Video, VideoComment as Comment, VideoStats } from '../types';

export function VideoExtras({ video, auth, onUpdated, onOpenProfile }: {
  video: Video; auth: Auth | null; onUpdated: (video: Video) => void; onOpenProfile?: (handle: string) => void
}) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [content, setContent] = useState('');
  const [replyTo, setReplyTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState('');
  const [likes, setLikes] = useState<Record<number, number>>({});
  const [likedComments, setLikedComments] = useState<number[]>([]);
  const [pendingLike, setPendingLike] = useState<number | null>(null);
  const [stats, setStats] = useState<VideoStats | null>(null);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState(video.title);
  const [description, setDescription] = useState(video.description);
  const [editing, setEditing] = useState(false);
  const [commentsLoading, setCommentsLoading] = useState(true);

  useEffect(() => {
    setTitle(video.title);
    setDescription(video.description);
  }, [video.id, video.title, video.description]);

  useEffect(() => {
    let active = true;
    setComments([]);
    setCommentsLoading(true);
    getComments(video.id)
      .then(response => { if (active) { setComments(response.data); setCommentsLoading(false); } })
      .catch(() => { if (active) { setMessage('Could not load comments'); setCommentsLoading(false); } });
    getVideoStats(video.id)
      .then(response => { if (active) setStats(response.data); }).catch(() => {});
    return () => { active = false; };
  }, [video.id]);

  useEffect(() => {
    let active = true;
    if (comments.length === 0) { setLikes({}); return; }
    getAllLikes(video.id)
      .then(response => { if (active) setLikes(response.data); }).catch(() => {});
    return () => { active = false; };
  }, [video.id, comments]);

  useEffect(() => {
    let active = true;
    setLikedComments([]);
    if (!auth) return;
    getMyCommentLikes(video.id)
      .then(response => { if (active) setLikedComments(response.data.commentIds); })
      .catch(() => { if (active) setMessage('Could not load your comment likes.'); });
    return () => { active = false; };
  }, [auth?.email, video.id]);

  const reply = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth || replyTo === null || !replyText.trim()) return;
    try {
      const response = await postReply(video.id, replyTo, replyText.trim());
      setComments(current => [...current, response.data]);
      setReplyText('');
      setReplyTo(null);
    } catch { setMessage('Could not publish reply'); }
  };

  const toggleLike = async (id: number) => {
    if (!auth || pendingLike !== null) return;
    setPendingLike(id);
    try {
      const response = await updateLike(video.id, id);
      setLikes(current => ({ ...current, [id]: response.data.likes }));
      setLikedComments(current => response.data.liked
        ? [...new Set([...current, id])]
        : current.filter(commentId => commentId !== id));
    } catch { setMessage('Could not update like'); }
    finally { setPendingLike(null); }
  };

  const postComment = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth || !content.trim()) return;
    try {
      const response = await createComment(video.id, content.trim());
      setComments(current => [...current, response.data]);
      setContent('');
      setMessage('');
    } catch { setMessage('Could not publish comment'); }
  };

  const saveMetadata = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!auth) return;
    try {
      await editVideo(video.id, title, description);
      onUpdated({ ...video, title, description });
      setEditing(false);
      setMessage('Video information updated');
    } catch { setMessage('Could not update video information'); }
  };

  return <div className="video-extras">
    {auth && (auth.publicName || auth.email).toLowerCase() === video.channel.toLowerCase() && <>
      <button type="button" aria-expanded={editing} onClick={() => setEditing(!editing)}>Edit video details</button>
      {editing && <form onSubmit={saveMetadata}>
        <input aria-label="Edit video title" value={title} maxLength={200} required onChange={e => setTitle(e.target.value)} />
        <textarea aria-label="Edit video description" value={description} maxLength={5000} onChange={e => setDescription(e.target.value)} />
        <button type="submit">Save changes</button>
      </form>}
    </>}
    {stats && <p>{stats.views} views · {stats.comments} comments</p>}
    <h2>Comments ({comments.length})</h2>
    {commentsLoading && <p className="studio-note" aria-live="polite">Loading comments...</p>}
    {(() => {
      const byParent = new Map<number, Comment[]>();
      const ids = new Set(comments.map(comment => comment.id));
      for (const comment of comments) {
        const parent = comment.parentId !== null && comment.parentId !== comment.id && ids.has(comment.parentId)
          ? comment.parentId : 0;
        byParent.set(parent, [...(byParent.get(parent) ?? []), comment]);
      }
      const renderComment = (comment: Comment, depth: number, ancestors: Set<number>): React.ReactNode => {
        if (ancestors.has(comment.id)) return null;
        const path = new Set(ancestors);
        path.add(comment.id);
        return <article key={comment.id} className={depth ? 'comment comment-reply' : 'comment'}>
          <div className="comment-content">
            <button type="button" className="comment-author" onClick={() => onOpenProfile?.(comment.author)}>{comment.author}</button>
            <p>{comment.content}</p>
            <small>{new Date(comment.createdAt).toLocaleString()}</small>
            <div className="comment-actions">
              <button type="button" disabled={!auth || pendingLike !== null} aria-pressed={likedComments.includes(comment.id)}
                onClick={() => toggleLike(comment.id)}>{likedComments.includes(comment.id) ? 'Unlike' : 'Like'} ({likes[comment.id] ?? 0})</button>
              {auth && depth === 0 && <button type="button" onClick={() => { setReplyTo(comment.id); setReplyText(''); }}>Reply</button>}
            </div>
            {auth && replyTo === comment.id && <form onSubmit={reply} className="comment-reply-form">
              <label htmlFor={'reply-' + comment.id}>Reply to {comment.author}</label>
              <textarea id={'reply-' + comment.id} required maxLength={2000}
                value={replyText} onChange={event => setReplyText(event.target.value)} />
              <div className="comment-actions">
                <button type="submit">Post reply</button>
                <button type="button" onClick={() => setReplyTo(null)}>Cancel</button>
              </div>
            </form>}
          </div>
          {(byParent.get(comment.id) ?? []).map(child => renderComment(child, depth + 1, path))}
        </article>;
      };
      return (byParent.get(0) ?? []).map(comment => renderComment(comment, 0, new Set<number>()));
    })()}
    {auth ? <form onSubmit={postComment}>
      <textarea aria-label="Write a comment" placeholder="Write a comment..." required maxLength={2000}
        value={content} onChange={e => setContent(e.target.value)} />
      <button type="submit">Post comment</button>
    </form> : <p>Log in to comment.</p>}
    {message && <p role="status">{message}</p>}
  </div>;
}

