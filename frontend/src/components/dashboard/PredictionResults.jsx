import { CLASS_DESCRIPTIONS } from '../../constants/clinical';
import { assetUrl } from '../../services/api';
import { Card } from '../common/UI';
import ConfidenceRing from './ConfidenceRing';
import ProbabilityChart from './ProbabilityChart';
import { Icons } from '../common/Icons';

export default function PredictionResults({ result, onDownload }) {
  if (!result) {
    return (
      <Card>
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          textAlign: 'center', padding: '48px 24px', gap: 14, minHeight: 280,
        }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20, border: '2px dashed var(--slate-200)',
            background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="var(--slate-300)" strokeWidth="1.5">
              <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--slate-600)' }}>En attente d'analyse</div>
            <div style={{ fontSize: 11, color: 'var(--slate-400)', maxWidth: 280, lineHeight: 1.6, marginTop: 4 }}>
              Renseignez le dossier clinique et téléversez une photographie dermoscopique.
            </div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className="ms-slide-up" style={{ borderTop: '3px solid var(--teal-500)' }}>
      <div style={{
        background: 'linear-gradient(135deg, var(--navy-950) 0%, var(--navy-800) 100%)',
        padding: 20, display: 'flex', gap: 16, alignItems: 'center',
      }}>
        <ConfidenceRing value={parseFloat(result.confidence)} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--teal-400)', marginBottom: 4 }}>
            Diagnostic Principal
          </div>
          <div style={{ fontSize: 26, fontWeight: 800, color: 'white', letterSpacing: -1, fontFamily: 'var(--font-serif)', fontStyle: 'italic', lineHeight: 1 }}>
            {result.predicted_class.toUpperCase()}
          </div>
          <div style={{ fontSize: 11, fontWeight: 500, color: 'rgba(255,255,255,.55)', marginTop: 4 }}>
            {result.predicted_fullname}
          </div>
          <div style={{ fontSize: 10, color: 'rgba(255,255,255,.35)', marginTop: 8, lineHeight: 1.5, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,.07)' }}>
            {CLASS_DESCRIPTIONS[result.predicted_class] || 'Description clinique en cours de développement.'}
          </div>
        </div>
      </div>

      <div style={{
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '12px 20px', borderBottom: '1px solid var(--slate-100)',
      }}>
        <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--slate-400)' }}>
          Résultats · <span style={{ color: 'var(--teal-600)' }}>{new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })}</span>
        </div>
        <button type="button" onClick={onDownload}
          style={{
            display: 'flex', alignItems: 'center', gap: 6, padding: '7px 14px', borderRadius: 8,
            border: '1.5px solid var(--slate-200)', background: 'white', color: 'var(--slate-600)',
            fontFamily: 'var(--font-sans)', fontSize: 11, fontWeight: 600, cursor: 'pointer',
          }}>
          <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Download}</svg>
          Compte-rendu PDF
        </button>
      </div>

      {(result.gradcam_url || result.image_url) && (
        <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--slate-100)' }}>
          <div style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px', color: 'var(--slate-400)', marginBottom: 12 }}>
            Explicabilité · Grad-CAM
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            {result.image_url && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--slate-500)', marginBottom: 6 }}>Image originale</div>
                <img
                  src={assetUrl(result.image_url)}
                  alt="Lésion originale"
                  style={{ width: '100%', borderRadius: 10, border: '1px solid var(--slate-200)' }}
                />
              </div>
            )}
            {result.gradcam_url && (
              <div>
                <div style={{ fontSize: 10, color: 'var(--slate-500)', marginBottom: 6 }}>Carte d&apos;activation</div>
                <img
                  src={assetUrl(result.gradcam_url)}
                  alt="Grad-CAM heatmap"
                  style={{ width: '100%', borderRadius: 10, border: '1px solid var(--slate-200)' }}
                />
              </div>
            )}
          </div>
        </div>
      )}

      <ProbabilityChart probabilities={result.probabilities} predictedClass={result.predicted_class} />
    </Card>
  );
}
