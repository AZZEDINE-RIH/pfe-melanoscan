import './styles/global.css';
import { RouterProvider } from 'react-router-dom';
import { ContextProvider } from './contexts/ContextProvider';
import router from './router';

/**
 * App shell — routing only.
 * Public:  /          → Home landing page
 *          /login      → Login / Register
 * Private: /dashboard  → New analysis panel (JWT required)
 *          /history     → Analysis history + PDF downloads
 */
export default function App() {
  return (
    <ContextProvider>
      <RouterProvider router={router} />
    </ContextProvider>
  );
}
