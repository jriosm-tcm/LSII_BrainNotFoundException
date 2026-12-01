import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { getEnv } from '../utils/Env';
import './Header.css';

type HeaderProps = {
  email: string | null;
  avatarUrl: string;
  onLogout: () => void;
};

function Header({ email, avatarUrl, onLogout }: HeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [searchParams, setSearchParams] = useSearchParams();

  const currentQuery = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(currentQuery);

  const [brokenAvatar, setBrokenAvatar] = useState<string | null>(null);

  const isCatalog = location.pathname === '/' || location.pathname === '/videos';

  const avatarSrc = avatarUrl ? new URL(avatarUrl, new URL(getEnv().MEDIA_BASE_URL, window.location.origin)).href : '';

  const showAvatar = avatarSrc !== '' && brokenAvatar !== avatarSrc;

  useEffect(() => {
    setQuery(currentQuery);
  }, [currentQuery, location.pathname]);

  function handleQueryChange(nextQuery: string) {
    setQuery(nextQuery);

    if (!isCatalog) {
      return;
    }

    const nextParams = new URLSearchParams(searchParams);

    if (nextQuery) {
      nextParams.set('q', nextQuery);
    } else {
      nextParams.delete('q');
    }

    setSearchParams(nextParams, { replace: true });
  }

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const term = query.trim();
    const nextParams = new URLSearchParams();

    if (term) {
      nextParams.set('q', term);
    }

    const search = nextParams.toString();

    navigate({
      pathname: '/videos',
      search: search ? `?${search}` : '',
    });
  }

  return (
    <header className="site-header">
      <Link to="/videos" className="header-brand" aria-label="ProTube: ir al catálogo">
        <span className="header-brand-symbol" aria-hidden="true">
          ▶
        </span>

        <span>
          Pro<span className="header-brand-accent">Tube</span>
        </span>
      </Link>

      <form className="header-search" role="search" onSubmit={handleSearch}>
        <input
          name="q"
          type="search"
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          placeholder="Buscar por título, descripción o autor..."
          aria-label="Buscar vídeos"
        />

        <button type="submit" className="btn btn-primary">
          Buscar
        </button>
      </form>

      <div className="header-actions">
        {email ? (
          <>
            {showAvatar ? (
              <img
                src={avatarSrc}
                alt={`Avatar de ${email}`}
                className="header-avatar"
                onError={() => setBrokenAvatar(avatarSrc)}
              />
            ) : (
              <span className="header-avatar-fallback" aria-hidden="true">
                {email.charAt(0).toUpperCase()}
              </span>
            )}

            <span className="header-email">{email}</span>

            <Link to="/profile" className="btn btn-outline-light">
              Mi perfil
            </Link>

            <Link to="/my-videos" className="btn btn-outline-light">
              Mis vídeos
            </Link>

            <Link to="/upload" className="btn btn-outline-light">
              Subir vídeo
            </Link>

            <button type="button" className="btn btn-outline-light" onClick={onLogout}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <Link to="/login" className="btn btn-outline-light">
            Iniciar sesión
          </Link>
        )}
      </div>
    </header>
  );
}

export default Header;
