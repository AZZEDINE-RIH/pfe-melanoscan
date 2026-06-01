import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Loader2, MessageCircle, ArrowLeft } from 'lucide-react';
import AppNavbar, { Footer } from '../components/common/Navbar';
import ChatPanel from '../components/chat/ChatPanel';
import { Card } from '../components/common/UI';
import { fetchDiagnosticHistory, parseApiError } from '../services/api';

export default function Chat() {
  const [searchParams] = useSearchParams();
  const analysisIdParam = searchParams.get('analysis_id');
  const analysisId = analysisIdParam ? Number(analysisIdParam) : null;

  const [analysisContext, setAnalysisContext] = useState(null);
  const [loading, setLoading] = useState(Boolean(analysisId));
  const [error, setError] = useState(null);

  const loadAnalysis = useCallback(async () => {
    if (!analysisId || Number.isNaN(analysisId)) {
      setAnalysisContext(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const records = await fetchDiagnosticHistory();
      const match = (Array.isArray(records) ? records : []).find((r) => r.id === analysisId);
      if (!match) {
        setError(`Analyse #${analysisId} introuvable dans votre historique.`);
        setAnalysisContext(null);
      } else {
        setAnalysisContext(match);
      }
    } catch (err) {
      setError(parseApiError(err));
      setAnalysisContext(null);
    } finally {
      setLoading(false);
    }
  }, [analysisId]);

  useEffect(() => {
    loadAnalysis();
  }, [loadAnalysis]);

  const pageTitle = useMemo(() => {
    if (analysisContext) {
      return `Assistant — Analyse #${analysisContext.id}`;
    }
    return 'Assistant Clinique';
  }, [analysisContext]);

  return (
    <div className="ms-page" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppNavbar />

      <main style={{ flex: 1, maxWidth: 900, width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ marginBottom: 20 }}>
          <Link
            to={analysisId ? '/history' : '/dashboard'}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 12,
              color: 'var(--slate-500)',
              textDecoration: 'none',
              marginBottom: 12,
            }}
          >
            <ArrowLeft size={14} />
            {analysisId ? "Retour à l'historique" : 'Retour au tableau de bord'}
          </Link>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MessageCircle size={22} style={{ color: 'var(--teal-600)' }} />
            <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--slate-900)' }}>{pageTitle}</h1>
          </div>
          <p style={{ margin: '8px 0 0', fontSize: 13, color: 'var(--slate-500)' }}>
            {analysisContext
              ? 'Questions cliniques contextualisées sur votre analyse enregistrée.'
              : 'Mode général — posez des questions sur la dermatologie et MelanoScan.'}
          </p>
        </div>

        {loading && (
          <Card style={{ padding: 32, display: 'flex', justifyContent: 'center', gap: 10, color: 'var(--slate-500)' }}>
            <Loader2 size={20} className="ms-spin" />
            Chargement du contexte clinique…
          </Card>
        )}

        {!loading && error && (
          <Card style={{ padding: 20, marginBottom: 16, borderColor: '#FECACA', background: '#FEF2F2' }}>
            <p style={{ margin: 0, color: '#B91C1C', fontSize: 13 }}>{error}</p>
          </Card>
        )}

        {!loading && (
          <ChatPanel
            analysisId={analysisContext?.id ?? null}
            analysisContext={analysisContext}
            detectedClass={analysisContext?.predicted_class}
          />
        )}
      </main>

      <Footer />
    </div>
  );
}
