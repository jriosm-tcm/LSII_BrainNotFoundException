import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export function RequireAuth() {
  const { auth } = useAuth();
  const location = useLocation();

  if (!auth)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search + location.hash }} />;

  return <Outlet context={{ auth }} />;
}
