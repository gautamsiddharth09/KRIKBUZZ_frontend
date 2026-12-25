import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '../../store/hooks.js';
import { selectIsAuthenticated, selectIsAdmin, selectAuth } from '../../store/selectors.js';

export function ProtectedRoute({ adminOnly = false }) {
  const authenticated = useAppSelector(selectIsAuthenticated);
  const admin = useAppSelector(selectIsAdmin);
  const auth = useAppSelector(selectAuth);
  const location = useLocation();

  // Avoid redirecting while a persisted session is still being verified.
  if (!auth.hydrated && auth.token) {
    return (
      <div className="grid min-h-[60dvh] place-items-center">
        <div className="skeleton h-8 w-40 rounded-lg" role="status" aria-label="Restoring session" />
      </div>
    );
  }

  if (!authenticated) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && !admin) return <Navigate to="/profile" replace />;
  return <Outlet />;
}
