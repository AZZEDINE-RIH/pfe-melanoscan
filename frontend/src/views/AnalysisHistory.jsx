import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2, RefreshCw, FileDown, History, MessageCircle } from 'lucide-react';
import AppNavbar, { Footer } from '../components/common/Navbar';
import { Card } from '../components/common/UI';
import { CLASS_FULLNAMES } from '../constants/clinical';
import { assetUrl, fetchDiagnosticHistory, parseApiError } from '../services/api';

const CLASS_BADGE = {
  mel: { bg: '#FEE2E2', color: '#991B1B', border: '#FECACA' },
  nv: { bg: '#DCFCE7', color: '#166534', border: '#BBF7D0' },
  bcc: { bg: '#FFEDD5', color: '#9A3412', border: '#FED7AA' },
  akiec: { bg: '#FEF3C7', color: '#92400E', border: '#FDE68A' },
  bkl: { bg: '#F1F5F9', color: '#334155', border: '#E2E8F0' },
  vasc: { bg: '#E0E7FF', color: '#3730A3', border: '#C7D2FE' },
  df: { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' },
};

function ClassBadge({ classCode }) {
  const style = CLASS_BADGE[classCode] || CLASS_BADGE.bkl;
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '4px 10px',
        borderRadius: 999,
        fontSize: 11,
        fontWeight: 700,
        background: style.bg,
        color: style.color,
        border: `1px solid ${style.border}`,
        textTransform: 'uppercase',
        letterSpacing: '.4px',
      }}
    >
      {classCode}
    </span>
  );
}

function ThumbnailPair({ imageUrl, gradcamUrl }) {
  if (!imageUrl && !gradcamUrl) {
    return <span style={{ fontSize: 11, color: 'var(--slate-400)' }}>—</span>;
  }
  return (
    <div style={{ display: 'flex', gap: 6 }}>
      {imageUrl && (
        <img
          src={assetUrl(imageUrl)}
          alt="Original"
          title="Image originale"
          style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--slate-200)' }}
        />
      )}
      {gradcamUrl && (
        <img
          src={assetUrl(gradcamUrl)}
          alt="Grad-CAM"
          title="Grad-CAM"
          style={{ width: 52, height: 52, objectFit: 'cover', borderRadius: 8, border: '1px solid var(--slate-200)' }}
        />
      )}
    </div>
  );
}

function PdfDownloadButton({ pdfPath, pdfUrl }) {
  const href = assetUrl(pdfUrl || pdfPath);
  if (!href) {
    return (
      <span style={{ fontSize: 11, color: 'var(--slate-400)' }}>Non disponible</span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="ms-btn-secondary"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 12px',
        fontSize: 11,
        textDecoration: 'none',
      }}
    >
      <FileDown size={14} />
      Télécharger PDF
    </a>
  );
}

function ChatAboutButton({ analysisId }) {
  const navigate = useNavigate();
  return (
    <button
      type="button"
      onClick={() => navigate(`/chat?analysis_id=${analysisId}`)}
      className="ms-btn-secondary"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '8px 12px',
        fontSize: 11,
        cursor: 'pointer',
      }}
    >
      <MessageCircle size={14} />
      Discuter de cette analyse
    </button>
  );
}

function HistoryRow({ item }) {
  return (
    <tr style={{ borderBottom: '1px solid var(--slate-100)' }}>
      <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--slate-600)', whiteSpace: 'nowrap' }}>
        {item.created_at_display || formatDate(item.created_at)}
      </td>
      <td style={{ padding: '14px 16px' }}>
        <ThumbnailPair imageUrl={item.image_url} gradcamUrl={item.gradcam_url} />
      </td>
      <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--slate-700)' }}>{item.patient_age ?? '—'}</td>
      <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--slate-700)', textTransform: 'capitalize' }}>
        {item.patient_sex ?? '—'}
      </td>
      <td style={{ padding: '14px 16px', fontSize: 12, color: 'var(--slate-700)', maxWidth: 140 }}>
        {item.lesion_localization ?? '—'}
      </td>
      <td style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <ClassBadge classCode={item.predicted_class} />
          <span style={{ fontSize: 10, color: 'var(--slate-500)', lineHeight: 1.3 }}>
            {item.predicted_fullname || CLASS_FULLNAMES[item.predicted_class]}
          </span>
        </div>
      </td>
      <td style={{ padding: '14px 16px', fontSize: 13, fontWeight: 700, color: 'var(--slate-800)' }}>
        {item.confidence}%
      </td>
      <td style={{ padding: '14px 16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <PdfDownloadButton pdfPath={item.pdf_report_path} pdfUrl={item.pdf_url} />
          <ChatAboutButton analysisId={item.id} />
        </div>
      </td>
    </tr>
  );
}

function HistoryCard({ item }) {
  return (
    <Card style={{ padding: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
        <div>
          <div style={{ fontSize: 11, color: 'var(--slate-400)', marginBottom: 4 }}>
            {item.created_at_display || formatDate(item.created_at)}
          </div>
          <ClassBadge classCode={item.predicted_class} />
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: 'var(--slate-800)' }}>{item.confidence}%</div>
      </div>
      <ThumbnailPair imageUrl={item.image_url} gradcamUrl={item.gradcam_url} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, fontSize: 11, color: 'var(--slate-600)' }}>
        <div><strong>Âge:</strong> {item.patient_age ?? '—'}</div>
        <div><strong>Sexe:</strong> {item.patient_sex ?? '—'}</div>
        <div style={{ gridColumn: '1 / -1' }}><strong>Localisation:</strong> {item.lesion_localization ?? '—'}</div>
      </div>
      <div style={{ marginTop: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <PdfDownloadButton pdfPath={item.pdf_report_path} pdfUrl={item.pdf_url} />
        <ChatAboutButton analysisId={item.id} />
      </div>
    </Card>
  );
}

function formatDate(iso) {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AnalysisHistory() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDiagnosticHistory();
      setRecords(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(parseApiError(err));
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return (
    <div className="ms-page" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppNavbar />

      <main style={{ flex: 1, maxWidth: 1200, width: '100%', margin: '0 auto', padding: '24px 16px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <History size={22} style={{ color: 'var(--teal-600)' }} />
              <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: 'var(--slate-900)' }}>
                Historique des analyses
              </h1>
            </div>
            <p style={{ margin: 0, fontSize: 13, color: 'var(--slate-500)' }}>
              Toutes vos analyses enregistrées — images, Grad-CAM et rapports PDF.
            </p>
          </div>
          <button type="button" onClick={loadHistory} disabled={loading} className="ms-btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <RefreshCw size={14} className={loading ? 'ms-spin' : ''} />
            Actualiser
          </button>
        </div>

        {loading && (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 48, color: 'var(--slate-500)', gap: 10 }}>
            <Loader2 size={22} className="ms-spin" />
            Chargement de l&apos;historique…
          </div>
        )}

        {!loading && error && (
          <Card style={{ padding: 20, borderColor: '#FECACA', background: '#FEF2F2' }}>
            <p style={{ margin: 0, color: '#B91C1C', fontSize: 13 }}>{error}</p>
          </Card>
        )}

        {!loading && !error && records.length === 0 && (
          <Card style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--slate-600)', fontWeight: 600 }}>Aucune analyse enregistrée</p>
            <p style={{ margin: '8px 0 0', fontSize: 12, color: 'var(--slate-400)' }}>
              Effectuez une première analyse depuis le tableau de bord.
            </p>
          </Card>
        )}

        {!loading && !error && records.length > 0 && (
          <>
            {/* Desktop table */}
            <Card className="hidden md:block" style={{ overflow: 'hidden' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                  <thead>
                    <tr style={{ background: 'var(--slate-50)', borderBottom: '1px solid var(--slate-200)' }}>
                      {['Date', 'Images', 'Âge', 'Sexe', 'Localisation', 'Classe prédite', 'Confiance', 'Actions'].map((h) => (
                        <th
                          key={h}
                          style={{
                            padding: '12px 16px',
                            textAlign: 'left',
                            fontSize: 10,
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '.5px',
                            color: 'var(--slate-500)',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.map((item) => (
                      <HistoryRow key={item.id} item={item} />
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Mobile cards */}
            <div className="md:hidden" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {records.map((item) => (
                <HistoryCard key={item.id} item={item} />
              ))}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
