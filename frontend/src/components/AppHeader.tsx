import { useLanguage } from '../i18n/LanguageContext';
import { useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useLogout } from '../hooks/useLogout';
import { getEnv } from '../utils/Env';
import { Brand } from './Brand';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggle } from './ThemeToggle';
import { useVideoState } from '../state/VideoStateContext';

export function AppHeader() {
  const { t } = useLanguage();
  const { auth, headerAvatar, setHeaderAvatar } = useAuth();
  const { logout, loggingOut, logoutError } = useLogout();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { query, setQuery, setSelectedVideo } = useVideoState();
  const urlQuery = searchParams.get('q') ?? '';

  useEffect(() => {
    if (location.pathname === '/') setQuery(urlQuery);
  }, [location.pathname, urlQuery, setQuery]);

  const search = (value: string) => {
    setQuery(value);
    setSelectedVideo(null);
    const params = new URLSearchParams(location.pathname === '/' ? searchParams : undefined);
    // New search always starts on the first catalog page.
    params.delete('page');
    if (value) params.set('q', value);
    else params.delete('q');
    if (location.pathname === '/') setSearchParams(params, { replace: true });
    else navigate({ pathname: '/', search: params.toString() });
  };

  return (
    <header className="site-header">
      <Brand />
      <div className="header-search">
        <span aria-hidden="true">⌕</span>
        <input
          className="search-field"
          type="search"
          value={query}
          onChange={(event) => search(event.target.value)}
          placeholder={t("Search titles, descriptions, tags...")}
          aria-label={t("Search videos")}
        />
      </div>
      <div className="header-actions">
        <LanguageSelector />
        <ThemeToggle />
        {auth && (
          <span className="user-chip">
            {headerAvatar ? (
              <img
                className="header-avatar"
                src={
                  headerAvatar.startsWith('/api/') ? getEnv().API_BASE_URL.slice(0, -4) + headerAvatar : headerAvatar
                }
                alt="Your profile picture"
                onError={() => setHeaderAvatar('')}
              />
            ) : (
              auth.email.slice(0, 1).toUpperCase()
            )}
          </span>
        )}
        <Link className="account-toggle" to={auth ? '/profile' : '/login'}>
          {auth ? t('My account') : t('Log in / Sign up')} <span aria-hidden="true">⌄</span>
        </Link>
        {auth && (
          <button type="button" className="header-logout" onClick={logout} disabled={loggingOut}>
            {t('Log out')}
          </button>
        )}
        {logoutError && <p role="alert">{logoutError}</p>}
      </div>
    </header>
  );
}
