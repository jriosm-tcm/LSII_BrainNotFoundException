import { useEffect, useState } from 'react';
import axios from 'axios';
import type { Auth, Video } from '../types';
import { editVideo, getCreatorVideoStats, getMyVideos, uploadVideoThumbnail } from '../api/videos';
import type { CreatorVideoStats } from '../api/videos';

const mediaUrl = (path: string) => path ? new URL(path, window.location.origin).toString() : '';
const errorMessage = (error: unknown, fallback: string) =>
  axios.isAxiosError(error) ? (error.response?.data?.error || fallback) : fallback;

export function CreatorStudio({ auth }: { auth: Auth }) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [stats, setStats] = useState<CreatorVideoStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [tags, setTags] = useState('');
  const [category, setCategory] = useState('Other');
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailVersion, setThumbnailVersion] = useState(0);

  const selected = videos.find(video => video.id === selectedId) ?? null;

  useEffect(() => {
    let active = true;
    getMyVideos().then(response => {
      if (!active) return;
      setVideos(response.data);
      setSelectedId(previous => response.data.some(video => video.id === previous)
        ? previous : (response.data[0]?.id ?? ''));
      setLoading(false);
    }).catch(() => {
      if (active) { setMessage('Could not load your videos.'); setLoading(false); }
    });
    return () => { active = false; };
  }, [auth.email]);

  useEffect(() => {
    if (!selected) {
      setStats(null);
      return;
    }
    setTitle(selected.title);
    setDescription(selected.description);
    setTags((selected.tags ?? []).join(', '));
    setCategory(selected.category || 'Other');
    setThumbnail(null);
    setMessage('');
    let active = true;
    setStats(null);
    getCreatorVideoStats(selected.id).then(response => {
      if (active) setStats(response.data);
    }).catch(() => { if (active) setMessage('Could not load analytics for this video.'); });
    return () => { active = false; };
  }, [selectedId, auth.email, selected?.id]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selected || busy) return;
    setBusy(true);
    setMessage('');
    try {
      const tagList = tags.split(',').map(tag => tag.trim()).filter(Boolean);
      if (tagList.length > 10 || tagList.some(tag => tag.length > 30)) {
        setMessage('Add up to 10 tags, each with a maximum of 30 characters.');
        setBusy(false);
        return;
      }
      await editVideo(selected.id, title.trim(), description, tagList, category);
      if (thumbnail) await uploadVideoThumbnail(selected.id, thumbnail);
      const response = await getMyVideos();
      setVideos(response.data);
      setThumbnail(null);
      setThumbnailVersion(current => current + 1);
      setMessage('Video details saved successfully.');
    } catch (error) {
      setMessage(errorMessage(error, 'Could not save your changes.'));
    } finally {
      setBusy(false);
    }
  };

  const points = stats?.dailyViews ?? [];
  const maximum = Math.max(1, ...points.map(day => day.views));
  const graphPoints = points.map((day, index) =>
    `${(index / Math.max(1, points.length - 1)) * 100},${100 - (day.views / maximum) * 90}`).join(' ');
  const totalViews = videos.length === 0 ? 0 : null;

  return <section className="dashboard-page creator-studio">
    <span className="eyebrow">CREATOR STUDIO</span>
    <h1>ProTube Studio</h1>
    <p className="dashboard-subtitle">Manage your uploads and follow their performance.</p>
    {loading && <p className="loading-state">Loading your videos...</p>}
    {!loading && videos.length === 0 && message && <p role="alert">{message}</p>}
    {!loading && videos.length === 0 && !message && <p className="empty-state">You have no uploads yet. Publish a video to unlock your studio.</p>}
    {!loading && videos.length > 0 && <div className="studio-layout">
      <aside className="studio-video-list" aria-label="Your videos">
        <h2>Content <span>{videos.length}</span></h2>
        {videos.map(video => <button key={video.id} type="button"
          className={video.id === selectedId ? 'studio-video-item selected' : 'studio-video-item'}
          aria-pressed={video.id === selectedId}
          onClick={() => setSelectedId(video.id)}>
          {video.thumbnailUrl ? <img src={mediaUrl(video.thumbnailUrl) + (thumbnailVersion ? '?v=' + thumbnailVersion : '')} alt="" /> : <span className="studio-video-placeholder" aria-hidden="true">▶</span>}
          <span><strong>{video.title}</strong><small>Video #{video.id}</small></span>
        </button>)}
      </aside>
      {selected && <div className="studio-main">
        <div className="studio-main-heading">
          <div><span className="eyebrow">VIDEO PERFORMANCE</span><h2>{selected.title}</h2></div>
          <a className="studio-external" href={mediaUrl(selected.videoUrl)} target="_blank" rel="noreferrer">Open video ↗</a>
        </div>
        <div className="studio-metrics">
          <article><span>Total views</span><strong>{stats ? stats.views.toLocaleString() : '—'}</strong></article>
          <article><span>Views · last 28 days</span><strong>{stats ? stats.viewsLast28Days.toLocaleString() : '—'}</strong></article>
          <article><span>Comments</span><strong>{stats ? stats.comments.toLocaleString() : '—'}</strong></article>
          <article><span>Uploaded videos</span><strong>{videos.length.toLocaleString()}</strong></article>
        </div>
        <div className="studio-panel">
          <div className="studio-section-heading"><h3>Views over time</h3><span>Last 28 days · UTC</span></div>
          {stats ? <>
            <div className="studio-graph">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img"
                aria-label={`Daily views over the last 28 days, total ${stats.viewsLast28Days}`}>
                <line x1="0" x2="100" y1="100" y2="100" stroke="#37383c" strokeWidth="1" />
                <line x1="0" x2="100" y1="50" y2="50" stroke="#28292c" strokeWidth=".5" strokeDasharray="2 2" />
                <polyline fill="none" stroke="#53fc18" strokeWidth="1.5" vectorEffect="non-scaling-stroke" points={graphPoints} />
                {points.map((day, index) => <circle key={day.date}
                  cx={(index / Math.max(1, points.length - 1)) * 100}
                  cy={100 - (day.views / maximum) * 90} r=".9" fill="#53fc18">
                  <title>{day.date}: {day.views} views</title>
                </circle>)}
              </svg>
            </div>
            <div className="studio-axis"><span>{points[0]?.date}</span><span>{points[points.length - 1]?.date}</span></div>
            <details className="studio-data-table">
              <summary>View daily analytics as a table</summary>
              <table aria-label="Daily video views (UTC)">
                <thead><tr><th scope="col">Date (UTC)</th><th scope="col">Views</th></tr></thead>
                <tbody>{points.map(day => <tr key={day.date}><th scope="row">{day.date}</th><td>{day.views}</td></tr>)}</tbody>
              </table>
            </details>
            <p className="studio-note">Real views recorded by ProTube. Older views without a timestamp count toward the total, but not the daily chart.</p>
          </> : <p className="studio-note">{message === 'Could not load analytics for this video.' ? 'Analytics unavailable.' : 'Loading analytics...'}</p>}
        </div>
        <div className="studio-panel">
          <div className="studio-section-heading"><h3>Edit video details</h3><span>Only you can change this video</span></div>
          <form className="studio-edit-form" onSubmit={save}>
            <label htmlFor="studio-title">Title</label>
            <input id="studio-title" required maxLength={200} value={title} onChange={event => setTitle(event.target.value)} />
            <label htmlFor="studio-description">Description</label>
            <textarea id="studio-description" maxLength={5000} value={description} onChange={event => setDescription(event.target.value)} />
            <label htmlFor="studio-category">Category</label>
            <select id="studio-category" value={category} onChange={event => setCategory(event.target.value)}>
              {['Other', 'Gaming', 'Music', 'Education', 'Technology', 'Entertainment', 'Sports', 'News', 'Lifestyle', 'Science'].map(option =>
                <option key={option} value={option}>{option}</option>)}
            </select>
            <label htmlFor="studio-tags">Tags (comma-separated, maximum 10)</label>
            <input id="studio-tags" value={tags} onChange={event => setTags(event.target.value)}
              placeholder="tutorial, gaming, guide" aria-describedby="studio-tags-help" />
            <small id="studio-tags-help" className="studio-note">Maximum 30 characters per tag. Tags help people find your video.</small>
            <label htmlFor="studio-thumbnail">Thumbnail · WebP, max 2 MB</label>
            <div className="studio-thumbnail-row">
              {selected.thumbnailUrl && <img src={mediaUrl(selected.thumbnailUrl) + (thumbnailVersion ? '?v=' + thumbnailVersion : '')} alt="Current video thumbnail" />}
              <input id="studio-thumbnail" type="file" accept=".webp,image/webp"
                onChange={event => setThumbnail(event.target.files?.[0] ?? null)} />
            </div>
            <div className="studio-form-footer">
              <button type="submit" disabled={busy || !title.trim()}>{busy ? 'Saving...' : 'Save changes'}</button>
              {message && <p role="status">{message}</p>}
            </div>
          </form>
        </div>
      </div>}
    </div>}
    {!loading && videos.length === 0 && !message && totalViews === 0 && <p className="studio-note">Only uploaded videos belonging to your account appear in this dashboard.</p>}
  </section>;
}
