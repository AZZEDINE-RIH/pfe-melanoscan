import ProbBar from './ProbBar';
import { Icons } from '../common/Icons';

export default function ProbabilityChart({ probabilities, predictedClass }) {
  return (
    <div style={{ padding: '16px 20px' }}>
      <div style={{
        fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.6px',
        color: 'var(--slate-400)', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Bars}</svg>
        Distribution de probabilité — 7 classes
      </div>
      {Object.entries(probabilities)
        .sort((a, b) => b[1] - a[1])
        .map(([label, prob]) => (
          <ProbBar key={label} label={label} prob={prob} isMain={label === predictedClass} />
        ))}
    </div>
  );
}
