import { useLanguage } from '../i18n/LanguageContext';
import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getPublicProfile } from '../api/profile';
import type { Profile } from '../api/profile';
import { getVideos } from '../api/videos';
import type { Video } from '../types';

const mediaUrl = (path: string) => path ? new URL(path, window.location.origin).toString() : '';

export function PublicProfile({ email, onWatch, actions }: { email: string; onWatch: (video: Video) => void; actions?: ReactNode }) {
  const { t } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [videos, setVideos] = useState<Video[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => {
    let active = true;
    setStatus('loading');
    setProfile(null);
    setVideos([]);
    Promise.all([getPublicProfile(email), getVideos()]).then(([profileResponse, videosResponse]) => {
      if (!active) return;
      setProfile(profileResponse.data);
      const currentName = profileResponse.data.username || profileResponse.data.email;
      setVideos(videosResponse.data.filter(video => video.channel.toLowerCase() === currentName.toLowerCase()));
      setStatus('ready');
    }).catch(error => {
      if (!active) return;
      setStatus(error?.response?.status === 404 ? 'missing' : 'error');
    });
    return () => { active = false; };
  }, [email]);

  if (status === 'loading') return <p className="loading-state">{t("Loading creator profile...")}</p>;
  if (status === 'missing') return <section className="dashboard-page"><h1>{t("Creator not found")}</h1><p className="dashboard-subtitle">{t("This profile does not exist.")}</p></section>;
  if (status === 'error' || !profile) return <p role="alert" className="empty-state">Could not load this creator profile. Please try again.</p>;

  return <section className="dashboard-page public-profile">
    <span className="eyebrow">{t("CREATOR PROFILE")}</span>
    <div className="public-profile-header">
      {profile.avatarUrl
        ? <img src={mediaUrl(profile.avatarUrl)} alt="" className="public-profile-avatar" />
        : <span className="public-profile-avatar public-profile-fallback">{profile.email[0]?.toUpperCase()}</span>}
      <div>
        <h1>{profile.email}</h1>
        {actions}
        <p className="dashboard-subtitle">{profile.description || t('This creator has not added a description yet.')}</p>
        <p className="studio-note">{videos.length} published {videos.length === 1 ? 'video' : 'videos'}</p>
      </div>
    </div>
    <h2 className="section-title">{t("Published videos")}</h2>
    {videos.length === 0 && <p className="empty-state">{t("No public videos from this creator yet.")}</p>}
    <div className="video-grid public-profile-videos">
      {videos.map(video => <button key={video.id} type="button" className="video-card" onClick={() => onWatch(video)}>
        {video.thumbnailUrl ? <img src={mediaUrl(video.thumbnailUrl)} alt="" /> : <div className="placeholder">▶</div>}
        <div className="video-card-text"><strong>{video.title}</strong><span>{video.category || 'Other'}</span></div>
      </button>)}
    </div>
  </section>;
}
