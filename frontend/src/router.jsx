import { createBrowserRouter, Navigate } from 'react-router-dom';
import DefaultLayout from './components/DefaultLayout';
import GuestLayout from './components/GuestLayout';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './components/Home';
import Articles from './components/pages/Articles';
import Login from './views/Login';
import NotFound from './views/NotFound';
import Dashboard from './pages/Dashboard';
import AnalysisHistory from './views/AnalysisHistory';
import Chat from './views/Chat';

const router = createBrowserRouter([
  {
    path: '/',
    element: <DefaultLayout />,
    children: [
      // Public landing page (default route)
      { index: true, element: <Home /> },
      { path: 'articles', element: <Articles /> },

      // Auth pages — redirect to dashboard if already logged in
      {
        element: <GuestLayout />,
        children: [
          { path: 'login', element: <Login /> },
          { path: 'auth/login', element: <Navigate to="/login" replace /> },
        ],
      },

      // Private dashboard — requires JWT in localStorage
      {
        element: <ProtectedRoute />,
        children: [
          { path: 'dashboard', element: <Dashboard /> },
          { path: 'history', element: <AnalysisHistory /> },
          { path: 'chat', element: <Chat /> },
        ],
      },

      { path: '*', element: <NotFound /> },
    ],
  },
]);

export default router;
