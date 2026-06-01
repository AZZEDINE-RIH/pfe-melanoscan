import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/ContextProvider';

/** Blocks private routes when no JWT is present. */
export default function ProtectedRoute() {
  const { token } = useAuth();
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
}
