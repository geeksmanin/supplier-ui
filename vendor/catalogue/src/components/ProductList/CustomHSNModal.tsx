import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@geeksman/core-ui';

export interface CustomHSNModalProps {
  isOpen: boolean;
  initialCode?: string;
  onClose: () => void;
  onSubmit: (data: { code: string; description: string; gstRate: number }) => Promise<void>;
}

const GST_SLABS = [0, 5, 12, 18, 28, 40];
const inputStyle: React.CSSProperties = {
  width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.85rem', borderRadius: '8px',
  border: '1.5px solid var(--border-color, #e2e8f0)', outline: 'none', boxSizing: 'border-box',
};
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-primary, #334155)', marginBottom: '0.35rem',
};

export const CustomHSNModal: React.FC<CustomHSNModalProps> = ({ isOpen, initialCode = '', onClose, onSubmit }) => {
  const codeInputRef = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState(initialCode);
  const [description, setDescription] = useState('');
  const [gstRate, setGstRate] = useState<number>(18);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) setTimeout(() => codeInputRef.current?.focus(), 50);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || saving) return;
    setSaving(true);
    try {
      await onSubmit({ code: code.trim(), description: description.trim(), gstRate: Number.isFinite(gstRate) ? gstRate : 0 });
    } finally {
      setSaving(false);
    }
  };

  const halfRate = +(gstRate / 2).toFixed(2);
  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.45)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 99999, padding: '1rem' }} onClick={onClose}>
      <div style={{ backgroundColor: 'var(--bg-surface, #ffffff)', borderRadius: '16px', boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.25)', width: '100%', maxWidth: '460px', overflow: 'hidden' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ padding: '1.15rem 1.35rem', borderBottom: '1px solid var(--border-color, #f1f5f9)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700 }}>New Custom HSN Master</h3>
            <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.72rem', opacity: 0.7 }}>Create a custom HSN/SAC code or override GST percentage</p>
          </div>
          <button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: '1.25rem' }}>&times;</button>
        </div>
        <form onSubmit={handleFormSubmit}>
          <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div>
              <label style={labelStyle}>HSN / SAC Code *</label>
              <input ref={codeInputRef} type="text" required value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. 85171300 or 3923" style={{ ...inputStyle, fontFamily: 'monospace' }} />
            </div>
            <div>
              <label style={labelStyle}>Applicable GST Rate (%) *</label>
              <input type="number" required min={0} max={100} step="0.01" value={gstRate} onChange={(e) => setGstRate(Number(e.target.value))} placeholder="e.g. 18" style={inputStyle} />
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
                {GST_SLABS.map((slab) => (
                  <button key={slab} type="button" onClick={() => setGstRate(slab)} style={{ padding: '2px 8px', fontSize: '0.72rem', fontWeight: 600, borderRadius: '6px', border: gstRate === slab ? '1px solid var(--color-primary, #2563eb)' : '1px solid var(--border-color, #cbd5e1)', backgroundColor: gstRate === slab ? 'var(--bg-selected, #eff6ff)' : 'transparent', cursor: 'pointer' }}>{slab}%</button>
                ))}
              </div>
              <span style={{ display: 'block', marginTop: '0.3rem', fontSize: '0.7rem', opacity: 0.75 }}>Auto-split: {halfRate}% CGST + {halfRate}% SGST (Intra-state) / {gstRate}% IGST (Inter-state)</span>
            </div>
            <div>
              <label style={labelStyle}>Tariff Description (Optional)</label>
              <textarea rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Canonical goods or service description..." style={{ ...inputStyle, resize: 'none' }} />
            </div>
          </div>
          <div style={{ padding: '0.85rem 1.35rem', borderTop: '1px solid var(--border-color, #f1f5f9)', display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" variant="primary" disabled={saving || !code.trim()}>{saving ? 'Saving...' : 'Save HSN Master'}</Button>
          </div>
        </form>
      </div>
    </div>
  );
};
