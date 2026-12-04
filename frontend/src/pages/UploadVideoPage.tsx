import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { generateThumbnail } from '../utils/generateThumbnail';
import { uploadVideo, uploadVideoThumbnail } from '../api/videos';
import { emptyUploadDraft, useVideoState } from '../state/VideoStateContext';
import type { UploadDraft } from '../state/VideoStateContext';

export function UploadVideoPage() {
  const navigate = useNavigate();
  const { uploadDraft, setUploadDraft } = useVideoState();
  const { title, description, category, tags, file, thumbnail } = uploadDraft;
  const updateDraft = (patch: Partial<UploadDraft>) => setUploadDraft((current) => ({ ...current, ...patch }));
  const [message, setMessage] = useState('');
  const [uploading, setUploading] = useState(false);
  const [generatingThumbnail, setGeneratingThumbnail] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const thumbnailInput = useRef<HTMLInputElement>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState('');

  useEffect(() => {
    const restoreInput = (input: HTMLInputElement | null, selected: File | null) => {
      if (!input) return;

      if (!selected) {
        input.value = '';
        return;
      }

      if (typeof DataTransfer === 'undefined') return;

      const transfer = new DataTransfer();
      transfer.items.add(selected);
      input.files = transfer.files;
    };

    restoreInput(fileInput.current, file);
    restoreInput(thumbnailInput.current, thumbnail);
  }, [file, thumbnail]);

  useEffect(() => {
    if (!thumbnail) {
      setThumbnailPreview('');
      return;
    }

    const url = URL.createObjectURL(thumbnail);
    setThumbnailPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [thumbnail]);

  const captureFrame = async () => {
    if (!file || uploading || generatingThumbnail) return;
    setGeneratingThumbnail(true);
    setMessage('');
    try {
      const captured = await generateThumbnail(file);
      updateDraft({ thumbnail: captured });
      setMessage('Thumbnail generated from the video. You can replace it with a custom WebP.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Could not generate a thumbnail.');
    } finally {
      setGeneratingThumbnail(false);
    }
  };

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
    if (
      thumbnail &&
      (thumbnail.size === 0 ||
        thumbnail.size > 2 * 1024 * 1024 ||
        (thumbnail.type !== 'image/webp' && !thumbnail.name.toLowerCase().endsWith('.webp')))
    ) {
      setMessage('Choose a WebP thumbnail up to 2 MB.');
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
      const response = await uploadVideo(form);

      if (thumbnail) {
        setMessage('Video uploaded. Uploading thumbnail...');

        try {
          await uploadVideoThumbnail(response.data.id, thumbnail);
        } catch {
          setUploadDraft(emptyUploadDraft);
          setMessage(
            'Your video was published, but its thumbnail could not be uploaded. ' +
              'You can add it from ProTube Studio.'
          );
          return;
        }
      }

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
          <label htmlFor="video-thumbnail">Video thumbnail (optional, WebP, up to 2 MB)</label>
          <button type="button" className="thumbnail-generate" onClick={captureFrame} disabled={!file || uploading || generatingThumbnail}>
            {generatingThumbnail ? 'Generating thumbnail...' : 'Use a frame from this video'}
          </button>

          <div className="studio-thumbnail-row">
            {thumbnailPreview && <img src={thumbnailPreview} alt="Video thumbnail preview" />}

            <input
              id="video-thumbnail"
              ref={thumbnailInput}
              type="file"
              accept=".webp,image/webp"
              disabled={uploading}
              onChange={(event) =>
                updateDraft({
                  thumbnail: event.target.files?.[0] ?? null,
                })
              }
            />
          </div>
          <button type="submit" disabled={!file || uploading || generatingThumbnail}>
            Publish video
          </button>
          {message && <p role="status">{message}</p>}
        </form>
      </div>
    </section>
  );
}
