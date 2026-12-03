import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate, useOutletContext } from 'react-router-dom';
import { uploadVideo } from '../api/videos';
import type { Auth } from '../types';
import { emptyUploadDraft, useVideoState } from '../state/VideoStateContext';
import type { UploadDraft } from '../state/VideoStateContext';

export function UploadVideoPage() {
  const { auth } = useOutletContext<{ auth: Auth }>();
  const navigate = useNavigate();
  const { uploadDraft, setUploadDraft } = useVideoState();
  const { title, description, category, tags, file } = uploadDraft;
  const updateDraft = (patch: Partial<UploadDraft>) => setUploadDraft((current) => ({ ...current, ...patch }));
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!file || !fileInput.current || typeof DataTransfer === 'undefined') return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    fileInput.current.files = transfer.files;
  }, [file]);

  const upload = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!file || uploading) return;
    const tagList = tags
      .split(',')
      .map((tag) => tag.trim())
      .filter(Boolean);
    if (tagList.length > 10 || tagList.some((tag) => tag.length > 30)) {
      setMessage('Add up to 10 tags, each with a maximum of 30 characters.');
      return;
    }
    const form = new FormData();
    form.append('file', file);
    form.append('title', title);
    form.append('description', description);
    form.append('category', category);
    form.append('tags', tagList.join(','));
    setUploading(true);
    setMessage('Uploading...');
    try {
      await uploadVideo(form, auth.header);
      setUploadDraft(emptyUploadDraft);
      navigate('/my-videos');
    } catch (error) {
      setMessage(axios.isAxiosError(error) ? error.response?.data?.error || 'Upload failed' : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="dashboard-page">
      <span className="eyebrow">CREATOR STUDIO</span>
      <h1>Upload video</h1>
      <p className="dashboard-subtitle">Share something new with your audience.</p>
      <div className="dashboard-card">
        <form onSubmit={upload} className="upload-form">
          <label htmlFor="video-title">Title</label>
          <input
            id="video-title"
            placeholder="Give your video a title"
            required
            maxLength={200}
            value={title}
            onChange={(e) => updateDraft({ title: e.target.value })}
          />
          <label htmlFor="video-description">Description</label>
          <textarea
            id="video-description"
            placeholder="What's your video about?"
            maxLength={5000}
            value={description}
            onChange={(e) => updateDraft({ description: e.target.value })}
          />
          <label htmlFor="video-category">Category</label>
          <select
            id="video-category"
            value={category}
            onChange={(event) => updateDraft({ category: event.target.value })}
          >
            {[
              'Other',
              'Gaming',
              'Music',
              'Education',
              'Technology',
              'Entertainment',
              'Sports',
              'News',
              'Lifestyle',
              'Science',
            ].map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          <label htmlFor="video-tags">Tags (comma-separated, maximum 10)</label>
          <input
            id="video-tags"
            placeholder="tutorial, gaming, guide"
            value={tags}
            onChange={(event) => updateDraft({ tags: event.target.value })}
          />
          <label htmlFor="video-file">Video file (MP4, up to 100 MB)</label>
          <input
            id="video-file"
            ref={fileInput}
            type="file"
            accept=".mp4,video/mp4"
            required
            onChange={(e) => updateDraft({ file: e.target.files?.[0] ?? null })}
          />
          <button type="submit" disabled={!file || uploading}>
            Publish video
          </button>
          {message && <p role="status">{message}</p>}
        </form>
      </div>
    </section>
  );
}
