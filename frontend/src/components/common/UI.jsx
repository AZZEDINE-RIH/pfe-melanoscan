export function Card({ children, style, className }) {
  return (
    <div className={className} style={{
      background: 'white', borderRadius: 16, boxShadow: 'var(--shadow-card)',
      border: '1px solid rgba(0,0,0,.05)', overflow: 'hidden', ...style,
    }}>
      {children}
    </div>
  );
}

export function CardHeader({ icon, title, sub, right }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '16px 20px', borderBottom: '1px solid var(--slate-100)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 32, height: 32, borderRadius: 8, display: 'flex', alignItems: 'center',
          justifyContent: 'center', background: 'var(--teal-50)', border: '1px solid var(--teal-100)',
          color: 'var(--teal-600)',
        }}>
          {icon}
        </div>
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--slate-800)' }}>{title}</div>
          {sub && (
            <div style={{
              fontSize: 10, color: 'var(--slate-400)', fontWeight: 500,
              textTransform: 'uppercase', letterSpacing: '.5px', marginTop: 1,
            }}>
              {sub}
            </div>
          )}
        </div>
      </div>
      {right}
    </div>
  );
}

export function FieldLabel({ icon, children }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700,
      color: 'var(--slate-500)', textTransform: 'uppercase', letterSpacing: '.6px', marginBottom: 8,
    }}>
      <span style={{ color: 'var(--slate-400)' }}>{icon}</span>
      {children}
    </div>
  );
}

export function MetaPill({ icon, children }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 5, padding: '4px 10px',
      borderRadius: 100, background: 'var(--slate-100)', border: '1px solid var(--slate-200)',
      fontSize: 10, fontWeight: 600, color: 'var(--slate-600)',
    }}>
      <span style={{ color: 'var(--slate-400)' }}>{icon}</span>
      {children}
    </div>
  );
}

export function SubmitButton({ analyzing, disabled, children }) {
  return (
    <button type="submit" disabled={disabled || analyzing}
      style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, width: '100%',
        padding: 12, borderRadius: 10, border: 'none',
        cursor: disabled || analyzing ? 'not-allowed' : 'pointer',
        fontFamily: 'var(--font-sans)', fontSize: 13, fontWeight: 700,
        background: 'var(--navy-900)', color: 'white',
        boxShadow: '0 4px 14px rgba(13,27,42,.35)',
        opacity: disabled || analyzing ? .5 : 1, transition: 'all .2s',
      }}>
      {children}
    </button>
  );
}

export function ErrorAlert({ message }) {
  if (!message) return null;
  return (
    <div style={{
      display: 'flex', gap: 10, alignItems: 'flex-start', background: '#FEF2F2',
      border: '1px solid #FED7D7', borderRadius: 10, padding: 12, marginTop: 12,
    }}>
      <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="var(--red-500)" strokeWidth="2" style={{ flexShrink: 0, marginTop: 1 }}>
        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span style={{ fontSize: 11, color: '#B91C1C', fontWeight: 500, lineHeight: 1.5 }}>{message}</span>
    </div>
  );
}
