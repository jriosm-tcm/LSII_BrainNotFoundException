import { useOutletContext } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { ProfileEditor } from '../components/ProfileEditor';
import { useLogout } from '../hooks/useLogout';
import type { Auth } from '../types';

export function ProfilePage() {
  const { auth } = useOutletContext<{ auth: Auth }>();
  const { setHeaderAvatar } = useAuth();
  const { logout, loggingOut, logoutError } = useLogout();

  return (
    <section className="dashboard-page">
      <span className="eyebrow">YOUR SPACE</span>
      <h1>My profile</h1>
      <p className="dashboard-subtitle">Manage your public profile and picture.</p>
      <div className="dashboard-card">
        <p className="signed-in">
          Signed in as <strong>{auth.email}</strong>
        </p>
        <ProfileEditor auth={auth} onAvatarChange={setHeaderAvatar} />
        <button type="button" className="secondary-button" onClick={logout} disabled={loggingOut}>
          Log out
        </button>
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </section>
  );
}
