import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/ContextProvider';

/** Public auth pages — redirect to dashboard if already logged in. */
export default function GuestLayout() {
  const { token } = useAuth();

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div>
      <Outlet />
    </div>
  );
}
