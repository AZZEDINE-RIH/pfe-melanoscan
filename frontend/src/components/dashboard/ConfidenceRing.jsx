import { useEffect, useState } from 'react';

export default function ConfidenceRing({ value }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const [offset, setOffset] = useState(circ);

  useEffect(() => {
    const t = setTimeout(() => setOffset(circ - (value / 100) * circ), 150);
    return () => clearTimeout(t);
  }, [value, circ]);

  return (
    <svg width={96} height={96} viewBox="0 0 96 96" style={{ transform: 'rotate(-90deg)' }}>
      <circle cx="48" cy="48" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4" />
      <circle cx="48" cy="48" r={r} fill="none" stroke="#22D3EE" strokeWidth="4"
        strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={offset} className="ms-ring" />
      <text x="48" y="44" textAnchor="middle" dominantBaseline="middle"
        style={{ fill: 'white', fontSize: 16, fontWeight: 800, fontFamily: 'var(--font-sans)', transform: 'rotate(90deg)', transformOrigin: '48px 48px' }}>
        {value}%
      </text>
      <text x="48" y="58" textAnchor="middle" dominantBaseline="middle"
        style={{ fill: '#22D3EE', fontSize: 7, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', fontFamily: 'var(--font-sans)', transform: 'rotate(90deg)', transformOrigin: '48px 48px' }}>
        Confiance
      </text>
    </svg>
  );
}
