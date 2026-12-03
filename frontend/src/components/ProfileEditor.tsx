import { useEffect, useState } from 'react';
import { getProfile, updateProfile, uploadAvatar } from '../api/profile';
import type { Auth } from '../types';
import { getEnv } from '../utils/Env';
import axios from 'axios';
import type { Profile } from '../api/profile';

export function ProfileEditor({ auth, onAvatarChange, onProfileChange, }: {
  auth: Auth;
  onAvatarChange?: (avatarUrl: string) => void;
  onProfileChange?: (profile: Profile) => void;
}) {
  const [description, setDescription] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getProfile().then(response => {
      if (!active) return;
      setUsername(response.data.username);
      setDescription(response.data.description);
      setAvatarUrl(response.data.avatarUrl);
      setLoading(false);
    }).catch(() => {
      if (active) setMessage('Could not load profile');
    });
    return () => { active = false; };
  }, [auth.email]);

  const save = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (saving || loading) return;
    setSaving(true);
    setMessage('');
    try {
      const response = await updateProfile({
        username: username.trim(),
        description,
      });
      setUsername(response.data.username);
      setAvatarUrl(response.data.avatarUrl);
      onProfileChange?.(response.data);

      let nextAvatar = response.data.avatarUrl;
      if (file) {
        try {
          const uploaded = await uploadAvatar(file);
          nextAvatar = uploaded.data.avatarUrl;
          setAvatarUrl(nextAvatar);
          setFile(null);
        } catch {
          setMessage(
            'Username and biography saved, but the picture could not be uploaded. ' +
            'Use a PNG or JPEG under 2 MB.'
          );
          return;
        }
      }
      onAvatarChange?.(nextAvatar);
      setMessage('Profile saved successfully');
    } catch (error) {
      setMessage(
        axios.isAxiosError(error)
          ? error.response?.data?.error || 'Could not save profile'
          : 'Could not save profile'
      );
    }
    finally { setSaving(false); }
  };

  return <form className="profile-form" onSubmit={save}>
    <div className="avatar-edit">
      {avatarUrl ? <img src={avatarUrl.startsWith("/api/") ? getEnv().API_BASE_URL.replace(/\/api$/, "") + avatarUrl : avatarUrl} alt="Current avatar" /> : <span className="avatar-fallback">{auth.email[0].toUpperCase()}</span>}
      <div><strong>Profile picture</strong><p>Upload a PNG or JPEG image (max 2 MB)</p>
        <input type="file" aria-label="Choose profile picture" accept="image/png,image/jpeg"
          onChange={e => setFile(e.target.files?.[0] ?? null)} />
      </div>
    </div>
    <label htmlFor="profile-username">Username</label>
    <input
      id="profile-username"
      type="text"
      autoComplete="nickname"
      minLength={3}
      maxLength={30}
      pattern="[A-Za-z0-9_]{3,30}"
      title="Use 3 to 30 letters, numbers or underscores"
      value={username}
      onChange={(event) => setUsername(event.target.value)}
      disabled={loading || saving}
      required
    />
    <label htmlFor="profile-description">About you</label>
    <textarea id="profile-description" maxLength={500} placeholder="Tell others about yourself"
      value={description} onChange={e => setDescription(e.target.value)} />
    <button type="submit" disabled={saving || loading}>{saving ? 'Saving...' : 'Save changes'}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
