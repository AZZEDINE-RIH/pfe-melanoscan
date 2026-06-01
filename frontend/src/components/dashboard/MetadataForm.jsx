import { useEffect, useState } from 'react';
import { LOCALIZATIONS } from '../../constants/clinical';
import { FieldLabel } from '../common/UI';
import { Icons } from '../common/Icons';

export default function MetadataForm({ age, sex, localization, onAgeChange, onSexChange, onLocalizationChange }) {
  const [sliderBg, setSliderBg] = useState('');

  useEffect(() => {
    const pct = ((age - 1) / 99) * 100;
    setSliderBg(`linear-gradient(to right, var(--teal-500) ${pct}%, var(--slate-200) ${pct}%)`);
  }, [age]);

  return (
    <>
      <div style={{ marginBottom: 18 }}>
        <FieldLabel icon={<svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Calendar}</svg>}>
          Âge du Patient
        </FieldLabel>
        <div style={{ position: 'relative', paddingTop: 26 }}>
          <span style={{ position: 'absolute', right: 0, top: 0, background: 'var(--navy-900)', color: 'white', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 100 }}>
            {age} ans
          </span>
          <input type="range" min="1" max="100" value={age} style={{ background: sliderBg }}
            onChange={(e) => onAgeChange(parseInt(e.target.value, 10))} />
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <FieldLabel icon={<svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.User}</svg>}>
          Sexe Biologique
        </FieldLabel>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 6 }}>
          {[['male', 'Male'], ['female', 'Female'], ['unknown', 'Unknown']].map(([val, label]) => (
            <button key={val} type="button" onClick={() => onSexChange(val)}
              style={{
                padding: '8px 10px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                border: `1.5px solid ${sex === val ? 'var(--teal-500)' : 'var(--slate-200)'}`,
                background: sex === val ? 'var(--teal-50)' : 'white',
                color: sex === val ? 'var(--teal-700)' : 'var(--slate-500)', cursor: 'pointer',
              }}>
              {label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ marginBottom: 18 }}>
        <FieldLabel icon={<svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Map}</svg>}>
          Localisation Anatomique
        </FieldLabel>
        <select className="ms-select" value={localization} onChange={(e) => onLocalizationChange(e.target.value)}>
          {LOCALIZATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
        </select>
      </div>
    </>
  );
}
