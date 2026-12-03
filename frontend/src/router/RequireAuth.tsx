import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function RequireAuth() {
  const { auth, checking, sessionError } = useAuth();
  const location = useLocation();
  if (checking) return <p className="loading-state">Checking session...</p>;
  if (sessionError)
    return (
      <section className="dashboard-page">
        <p role="alert">{sessionError}</p>
        <button type="button" className="studio-link" onClick={() => window.location.reload()}>
          Try again
        </button>
      </section>
    );
  if (!auth)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;
  return <Outlet context={{ auth }} />;
}
