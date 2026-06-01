import { useState } from 'react';
import { Loader2, ShieldCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axiosClient from '../services/axios-client';
import { useAuth } from '../contexts/ContextProvider';
import AppNavbar, { Footer } from '../components/common/Navbar';

export default function Login() {
  const { setUser, setToken, setNotification } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    agreeToTerms: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [buttonLoading, setButtonLoading] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = () => {
    setFieldErrors({});
    setButtonLoading(true);

    if (isLogin) {
      axiosClient
        .post('/login', { email: formData.email, password: formData.password })
        .then((response) => {
          setToken(response.data.token);
          setUser(response.data.user);
          setNotification('Connexion réussie !');
          navigate('/dashboard');
        })
        .catch((err) => {
          const data = err.response?.data;
          if (data?.errors) setFieldErrors(data.errors);
          else if (data?.message) setFieldErrors({ general: [data.message] });
          else setFieldErrors({ general: ['Identifiants incorrects.'] });
        })
        .finally(() => setButtonLoading(false));
    } else {
      if (formData.password !== formData.confirmPassword) {
        setFieldErrors({ general: ['Les mots de passe ne correspondent pas.'] });
        setButtonLoading(false);
        return;
      }
      if (!formData.agreeToTerms) {
        setFieldErrors({ general: ['Vous devez accepter les conditions.'] });
        setButtonLoading(false);
        return;
      }

      axiosClient
        .post('/register', {
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
        })
        .then((response) => {
          setToken(response.data.token);
          setUser(response.data.user);
          setNotification('Compte créé avec succès !');
          navigate('/dashboard');
        })
        .catch((err) => {
          const data = err.response?.data;
          if (data?.errors) setFieldErrors(data.errors);
          else if (data?.message) setFieldErrors({ general: [data.message] });
          else setFieldErrors({ general: ['Inscription échouée.'] });
        })
        .finally(() => setButtonLoading(false));
    }
  };

  const switchMode = (loginMode) => {
    setIsLogin(loginMode);
    setFormData({ fullName: '', email: '', password: '', confirmPassword: '', agreeToTerms: false });
    setFieldErrors({});
  };

  return (
    <div className="ms-page" style={{ display: 'flex', flexDirection: 'column' }}>
      <AppNavbar />

      <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 16px' }}>
        <div style={{ width: '100%', maxWidth: 420 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 52, height: 52, borderRadius: 14, margin: '0 auto 16px',
              background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(6,182,212,.35)',
            }}>
              <ShieldCheck size={26} color="white" strokeWidth={2} />
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: 'var(--slate-900)', letterSpacing: '-.3px', margin: 0 }}>
              MelanoScan<span style={{ color: 'var(--teal-600)' }}>V12</span>
            </h1>
            <p style={{ fontSize: 13, color: 'var(--slate-500)', marginTop: 6 }}>
              {isLogin ? 'Connectez-vous à votre espace clinique' : 'Créez votre compte professionnel'}
            </p>
          </div>

          <div className="ms-auth-card ms-slide-up">
            <div className="ms-auth-tabs">
              <button
                type="button"
                onClick={() => switchMode(true)}
                className={`ms-auth-tab${isLogin ? ' active' : ''}`}
              >
                Connexion
              </button>
              <button
                type="button"
                onClick={() => switchMode(false)}
                className={`ms-auth-tab${!isLogin ? ' active' : ''}`}
              >
                Inscription
              </button>
            </div>

            {fieldErrors.general && (
              <div style={{
                marginBottom: 16, padding: '12px 14px',
                background: '#FEF2F2', border: '1px solid #FECACA',
                borderRadius: 10, color: '#B91C1C', fontSize: 13,
              }}>
                {fieldErrors.general.join(' ')}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {!isLogin && (
                <div>
                  <label className="ms-field-label" htmlFor="fullName">Nom complet</label>
                  <input
                    id="fullName"
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className="ms-input"
                    placeholder="Dr. Martin Dupont"
                  />
                  {fieldErrors.name && (
                    <p style={{ color: '#DC2626', fontSize: 12, marginTop: 6 }}>{fieldErrors.name.join(' ')}</p>
                  )}
                </div>
              )}

              <div>
                <label className="ms-field-label" htmlFor="email">Email</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="ms-input"
                  placeholder="email@exemple.com"
                />
                {fieldErrors.email && (
                  <p style={{ color: '#DC2626', fontSize: 12, marginTop: 6 }}>{fieldErrors.email.join(' ')}</p>
                )}
              </div>

              <div>
                <label className="ms-field-label" htmlFor="password">Mot de passe</label>
                <input
                  id="password"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="ms-input"
                  placeholder="••••••••"
                />
              </div>

              {!isLogin && (
                <>
                  <div>
                    <label className="ms-field-label" htmlFor="confirmPassword">Confirmer le mot de passe</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleInputChange}
                      className="ms-input"
                      placeholder="••••••••"
                    />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: 12, color: 'var(--slate-600)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      name="agreeToTerms"
                      checked={formData.agreeToTerms}
                      onChange={handleInputChange}
                      style={{ marginTop: 2, accentColor: 'var(--teal-600)' }}
                    />
                    J&apos;accepte les conditions d&apos;utilisation et la politique de confidentialité
                  </label>
                </>
              )}

              <button
                type="button"
                onClick={handleSubmit}
                disabled={buttonLoading}
                className="ms-btn-primary ms-btn-primary-block"
                style={{ opacity: buttonLoading ? 0.75 : 1, cursor: buttonLoading ? 'not-allowed' : 'pointer' }}
              >
                {buttonLoading && <Loader2 size={18} className="ms-spin" />}
                {isLogin ? 'Se connecter' : 'Créer le compte'}
              </button>

              <button type="button" onClick={() => navigate('/')} className="ms-btn-secondary ms-btn-secondary-block">
                Retour à l&apos;accueil
              </button>
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: 11, color: 'var(--slate-400)', marginTop: 20, lineHeight: 1.5 }}>
            Plateforme académique PFE — usage démonstration uniquement
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
