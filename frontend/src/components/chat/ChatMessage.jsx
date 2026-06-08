

import { URGENCY_COLORS } from '../../constants/clinical';
import ReactMarkdown from 'react-markdown';

export default function ChatMessage({ msg }) {
  const isBot = msg.sender === 'bot';
  const uc = msg.urgency ? URGENCY_COLORS[msg.urgency] : null;

  if (!isBot) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
        <div style={{ background: 'var(--navy-900)', color: 'rgba(255,255,255,.9)', borderRadius: '12px 12px 2px 12px', padding: '10px 14px', fontSize: 11.5, lineHeight: 1.6, maxWidth: '85%' }}>
          {msg.text}
        </div>
        <span style={{ fontSize: 9, color: 'var(--slate-400)', padding: '0 2px', fontWeight: 500 }}>{msg.timestamp}</span>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
      <div style={{ width: 24, height: 24, borderRadius: 6, background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
        <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
      </div>
      <div style={{ background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: '12px 12px 12px 2px', padding: '10px 14px', fontSize: 11.5, color: 'var(--slate-700)', lineHeight: 1.6, maxWidth: '85%' }}>
        {uc && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 100, fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', background: uc.bg, color: uc.color, border: `1px solid ${uc.border}`, marginBottom: 6 }}>
            Priorité : {msg.urgency}
          </div>
        )}

        {/* ── CHANGEMENT ICI : ReactMarkdown au lieu de <p> ── */}
        <ReactMarkdown
          components={{
            h3: ({ children }) => (
              <p style={{ margin: '10px 0 4px', fontWeight: 700, fontSize: 12,
                          color: 'var(--teal-600)', borderBottom: '1px solid var(--slate-200)',
                          paddingBottom: 3 }}>
                {children}
              </p>
            ),
            p: ({ children }) => (
              <p style={{ margin: '4px 0', fontSize: 11.5, lineHeight: 1.65 }}>
                {children}
              </p>
            ),
            strong: ({ children }) => (
              <strong style={{ fontWeight: 700, color: 'var(--slate-800)' }}>
                {children}
              </strong>
            ),
            ul: ({ children }) => (
              <ul style={{ margin: '6px 0', paddingLeft: 18, display: 'flex',
                           flexDirection: 'column', gap: 4 }}>
                {children}
              </ul>
            ),
            li: ({ children }) => (
              <li style={{ fontSize: 11.5, lineHeight: 1.6, color: 'var(--slate-700)' }}>
                {children}
              </li>
            ),
            hr: () => (
              <hr style={{ border: 'none', borderTop: '1px solid var(--slate-200)',
                           margin: '8px 0' }}/>
            ),
          }}
        >
          {msg.text}
        </ReactMarkdown>
      </div>
      <span style={{ fontSize: 9, color: 'var(--slate-400)', padding: '0 2px', fontWeight: 500 }}>{msg.timestamp}</span>
    </div>
  );
}


// import { URGENCY_COLORS } from '../../constants/clinical';

// export default function ChatMessage({ msg }) {
//   const isBot = msg.sender === 'bot';
//   const uc = msg.urgency ? URGENCY_COLORS[msg.urgency] : null;

//   if (!isBot) {
//     return (
//       <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 2 }}>
//         <div style={{ background: 'var(--navy-900)', color: 'rgba(255,255,255,.9)', borderRadius: '12px 12px 2px 12px', padding: '10px 14px', fontSize: 11.5, lineHeight: 1.6, maxWidth: '85%' }}>
//           {msg.text}
//         </div>
//         <span style={{ fontSize: 9, color: 'var(--slate-400)', padding: '0 2px', fontWeight: 500 }}>{msg.timestamp}</span>
//       </div>
//     );
//   }

//   return (
//     <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
//       <div style={{ width: 24, height: 24, borderRadius: 6, background: 'linear-gradient(135deg, var(--teal-500), var(--teal-600))', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 2 }}>
//         <svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><circle cx="12" cy="12" r="10"/><polyline points="12 8 12 12 14 14"/></svg>
//       </div>
//       <div style={{ background: 'var(--slate-50)', border: '1px solid var(--slate-200)', borderRadius: '12px 12px 12px 2px', padding: '10px 14px', fontSize: 11.5, color: 'var(--slate-700)', lineHeight: 1.6, maxWidth: '85%' }}>
//         {uc && (
//           <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, padding: '2px 8px', borderRadius: 100, fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.5px', background: uc.bg, color: uc.color, border: `1px solid ${uc.border}`, marginBottom: 6 }}>
//             Priorité : {msg.urgency}
//           </div>
//         )}
//         <p style={{ margin: 0 }}>{msg.text}</p>
//       </div>
//       <span style={{ fontSize: 9, color: 'var(--slate-400)', padding: '0 2px', fontWeight: 500 }}>{msg.timestamp}</span>
//     </div>
//   );
// }
