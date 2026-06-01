import { useRef, useState } from 'react';
import { FieldLabel } from '../common/UI';
import { Icons } from '../common/Icons';

export default function ImageUploader({ imageFile, imagePreview, onFileSelected }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) onFileSelected(e.dataTransfer.files[0]);
  };

  return (
    <div style={{ marginBottom: 20 }}>
      <FieldLabel icon={<svg width={12} height={12} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Upload}</svg>}>
        Photographie Dermoscopique
      </FieldLabel>
      <div
        onDragEnter={handleDrag} onDragOver={handleDrag} onDragLeave={handleDrag} onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        role="button" tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
        style={{
          border: `2px dashed ${dragActive ? 'var(--teal-400)' : 'var(--slate-200)'}`,
          borderRadius: 12, padding: '24px 16px', textAlign: 'center', cursor: 'pointer',
          minHeight: 150, display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 8, background: dragActive ? 'var(--teal-50)' : imagePreview ? 'var(--slate-50)' : 'white',
          transition: 'all .2s',
        }}>
        <input type="file" ref={fileInputRef} accept=".jpg,.jpeg,.png" style={{ display: 'none' }}
          onChange={(e) => e.target.files?.[0] && onFileSelected(e.target.files[0])} />
        {imagePreview ? (
          <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <img src={imagePreview} alt="Aperçu" style={{ maxHeight: 110, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--slate-200)' }} />
            <div style={{ fontSize: 10, color: 'var(--slate-400)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {imageFile?.name}
            </div>
          </div>
        ) : (
          <>
            <div style={{ width: 44, height: 44, borderRadius: 12, background: 'var(--teal-50)', border: '1px solid var(--teal-100)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--teal-500)' }}>
              <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">{Icons.Upload}</svg>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--slate-700)' }}>Glissez-déposez l'image</div>
            <div style={{ fontSize: 10, color: 'var(--slate-400)' }}>JPG · JPEG · PNG acceptés</div>
          </>
        )}
      </div>
    </div>
  );
}
