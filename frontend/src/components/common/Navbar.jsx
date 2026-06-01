import { useNavigate, useLocation } from 'react-router-dom';
import { Home, LayoutDashboard, LogOut, LogIn, History, BookOpen } from 'lucide-react';
import { useAuth } from '../../contexts/ContextProvider';

export default function AppNavbar({ apiStatus, onRefresh, showApiStatus = false }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, setToken, setUser } = useAuth();

  const logout = () => {
    setToken(null);
    setUser(null);
    navigate('/login');
  };

  const statusDotStyle = {
    width: 8, height: 8, borderRadius: '50%',
    background: apiStatus === 'online' ? 'var(--green-500)' : apiStatus === 'degraded' ? 'var(--amber-500)' : apiStatus === 'offline' ? 'var(--red-500)' : 'var(--amber-500)',
    boxShadow: apiStatus === 'online' ? '0 0 0 2px rgba(34,197,94,.25)' : 'none',
    animation: apiStatus === 'online' ? 'ms-pulse 2s infinite' : 'none',
  };

  const statusLabel = {
    online: 'En ligne',
    degraded: 'Modèle invalide',
    offline: 'Hors ligne',
    checking: 'Vérification…',
  }[apiStatus] || 'Vérification…';

  const navLinkStyle = (active) => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 14px',
    borderRadius: 8,
    border: '1px solid rgba(255,255,255,.12)',
    background: active ? 'rgba(6,182,212,.18)' : 'rgba(255,255,255,.06)',
    color: active ? 'var(--teal-400)' : 'rgba(255,255,255,.75)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background .15s, color .15s',
  });

  const actionBtnStyle = (variant = 'ghost') => ({
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
    padding: '7px 14px',
    borderRadius: 8,
    border: variant === 'primary' ? 'none' : '1px solid rgba(255,255,255,.12)',
    background: variant === 'primary'
      ? 'linear-gradient(135deg, var(--teal-500), var(--teal-600))'
      : variant === 'danger'
        ? 'rgba(239,68,68,.12)'
        : 'rgba(255,255,255,.06)',
    color: variant === 'primary' ? 'white' : variant === 'danger' ? '#FCA5A5' : 'rgba(255,255,255,.75)',
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
  });

  return (
    <header style={{
      background: 'var(--navy-950)',
      borderBottom: '1px solid rgba(255,255,255,.06)',
      padding: '0 24px',
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      backgroundImage: 'radial-gradient(ellipse 60% 80% at 10% 50%, rgba(6,182,212,.08) 0%, transparent 70%),radial-gradient(ellipse 40% 60% at 90% 50%, rgba(6,182,212,.05) 0%, transparent 70%)',
    }}>
      <button
        type="button"
        onClick={() => navigate('/')}
        style={{
          display: 'flex', alignItems: 'center', gap: 12,
          background: 'none', border: 'none', cursor: 'pointer', padding: 0,
        }}
      >
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 0 0 1px rgba(6,182,212,.4),0 4px 12px rgba(6,182,212,.3)',
        }}>
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/><circle cx="12" cy="12" r="2" fill="white" stroke="none"/>
          </svg>
        </div>
        <div style={{ textAlign: 'left' }}>
          <div style={{ color: 'white', fontSize: 15, fontWeight: 700, letterSpacing: '-.3px' }}>
            MelanoScan<span style={{ color: 'var(--teal-400)' }}>V12</span>
          </div>
          <div style={{ color: 'rgba(255,255,255,.35)', fontSize: 10, letterSpacing: '.5px', textTransform: 'uppercase', marginTop: 1 }}>
            Plateforme Clinique · Analyse Multimodale
          </div>
        </div>
      </button>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <button type="button" onClick={() => navigate('/')} style={navLinkStyle(location.pathname === '/')}>
          <Home size={14} />
          Accueil
        </button>

        <button type="button" onClick={() => navigate('/articles')} style={navLinkStyle(location.pathname === '/articles')}>
          <BookOpen size={14} />
          Articles
        </button>

        {token && (
          <>
            <button type="button" onClick={() => navigate('/dashboard')} style={navLinkStyle(location.pathname === '/dashboard')}>
              <LayoutDashboard size={14} />
              Nouvelle analyse
            </button>
            <button type="button" onClick={() => navigate('/history')} style={navLinkStyle(location.pathname === '/history')}>
              <History size={14} />
              Historique
            </button>
          </>
        )}

        {showApiStatus && (
          <>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,.05)',
              border: '1px solid rgba(255,255,255,.1)', borderRadius: 100, padding: '5px 12px',
              fontSize: 11, color: 'rgba(255,255,255,.5)',
            }}>
              <div style={statusDotStyle} />
              <span style={{ fontWeight: 700, fontSize: 10, textTransform: 'uppercase', letterSpacing: '.6px', color: 'white' }}>
                {statusLabel}
              </span>
            </div>
            <button type="button" onClick={onRefresh} aria-label="Rafraîchir le statut API"
              style={{
                width: 32, height: 32, borderRadius: 8, border: '1px solid rgba(255,255,255,.1)',
                background: 'rgba(255,255,255,.05)', color: 'rgba(255,255,255,.4)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              }}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
              </svg>
            </button>
          </>
        )}

        {user?.name && (
          <span style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', fontWeight: 500, padding: '0 4px' }}>
            {user.name}
          </span>
        )}

        {token ? (
          <button type="button" onClick={logout} style={actionBtnStyle('danger')}>
            <LogOut size={14} />
            Déconnexion
          </button>
        ) : (
          <button type="button" onClick={() => navigate('/login')} style={actionBtnStyle('primary')}>
            <LogIn size={14} />
            Connexion
          </button>
        )}
      </div>
    </header>
  );
}

export { AppNavbar as Navbar };

export function StatusBanners({ apiStatus }) {
  if (apiStatus === 'offline') {
    return (
      <div style={{ background: '#FEF2F2', border: '1px solid #FED7D7', borderRadius: 12, padding: '14px 16px', display: 'flex', gap: 12 }}>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#991B1B', marginBottom: 2 }}>Serveur Backend Inaccessible</div>
          <div style={{ fontSize: 11, color: '#B91C1C', lineHeight: 1.5 }}>
            Démarrez FastAPI avec <code style={{ fontSize: 10, background: '#FED7D7', padding: '1px 4px', borderRadius: 3 }}>uvicorn main:app --reload</code> dans <code style={{ fontSize: 10, background: '#FED7D7', padding: '1px 4px', borderRadius: 3 }}>backend</code>.
          </div>
        </div>
      </div>
    );
  }
  if (apiStatus === 'degraded') {
    return (
      <div style={{ background: '#FFFBEB', border: '1px solid #FDE68A', borderRadius: 12, padding: '14px 16px' }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#92400E', marginBottom: 2 }}>FastAPI en ligne — modèle invalide</div>
        <div style={{ fontSize: 11, color: '#B45309', lineHeight: 1.5 }}>
          Copiez <code style={{ fontSize: 10, background: '#FEF3C7', padding: '1px 4px', borderRadius: 3 }}>best_melanoscan_v12.pth</code> dans <code style={{ fontSize: 10, background: '#FEF3C7', padding: '1px 4px', borderRadius: 3 }}>backend/</code> et relancez uvicorn.
        </div>
      </div>
    );
  }
  return null;
}

export function Footer() {
  return (
    <footer style={{
      background: 'var(--navy-950)', borderTop: '1px solid rgba(255,255,255,.05)',
      padding: '14px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8,
    }}>
      <div style={{ fontSize: 11, color: 'rgba(255,255,255,.25)' }}>
        MelanoScan V12 &copy; {new Date().getFullYear()} — Plateforme Clinique d'Aide au Diagnostic Multimodal
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,.2)', fontWeight: 500 }}>Projet de Fin d'Études (PFE)</span>
      </div>
    </footer>
  );
}
