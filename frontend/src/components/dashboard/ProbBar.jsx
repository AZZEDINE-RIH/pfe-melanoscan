import { useEffect, useState } from 'react';
import { CLASS_FULLNAMES } from '../../constants/clinical';

export default function ProbBar({ label, prob, isMain }) {
  const [width, setWidth] = useState('0%');
  const pct = (prob * 100).toFixed(2);
  const shortName = (CLASS_FULLNAMES[label] || '').split(' ').slice(0, 2).join(' ');

  useEffect(() => {
    const t = setTimeout(() => setWidth(`${pct}%`), 200);
    return () => clearTimeout(t);
  }, [pct]);

  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
        <div>
          <span style={{ fontSize: 11, fontWeight: isMain ? 800 : 700, color: isMain ? 'var(--navy-900)' : 'var(--slate-600)' }}>
            {label.toUpperCase()}
          </span>
          <span style={{ fontSize: 9, color: 'var(--slate-400)', marginLeft: 4 }}>{shortName}</span>
        </div>
        <span style={{ fontSize: 11, fontWeight: 700, color: isMain ? 'var(--teal-600)' : 'var(--slate-500)' }}>
          {pct}%
        </span>
      </div>
      <div style={{ height: 6, background: 'var(--slate-100)', borderRadius: 100, overflow: 'hidden' }}>
        <div className="ms-prob-bar" style={{
          height: '100%', width, borderRadius: 100,
          background: isMain
            ? 'linear-gradient(90deg, var(--teal-600), var(--teal-400))'
            : 'linear-gradient(90deg, var(--slate-300), var(--slate-200))',
        }} />
      </div>
    </div>
  );
}
