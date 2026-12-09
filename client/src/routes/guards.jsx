import { Navigate, Outlet, useLocation } from 'react-router';
import { useCurrentUser } from '../api/auth.js';

export function GuestOnly() {
  const { data: user } = useCurrentUser();
  return user ? <Navigate to="/" replace /> : <Outlet />;
}

export function RequireAuth() {
  const { data: user } = useCurrentUser();
  const location = useLocation();
  if (!user) return <Navigate to="/welcome" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

export function RequireAdmin() {
  const { data: user } = useCurrentUser();
  return user?.role === 'admin' ? <Outlet /> : <Navigate to="/" replace />;
}

export function RequireVerified() {
  const { data: user } = useCurrentUser();
  return user?.isVerified ? <Outlet /> : <Navigate to="/sell" replace />;
}
