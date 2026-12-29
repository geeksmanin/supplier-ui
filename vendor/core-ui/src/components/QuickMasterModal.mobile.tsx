import React from 'react';
import { Button } from './Button';
import type { QuickMasterModalViewProps } from './QuickMasterModal.types';

export const QuickMasterModalMobile: React.FC<QuickMasterModalViewProps> = ({
  title,
  onClose,
  nameInputRef,
  name,
  setName,
  description,
  setDescription,
  autoGenerateCode,
  onToggleAutoGenerate,
  code,
  setCode,
  saving,
  validatingCode,
  codeExists,
  handleSave,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'center',
      zIndex: 99999,
    }}
    onClick={onClose}
  >
    <div
      style={{
        backgroundColor: '#ffffff',
        borderTopLeftRadius: '16px',
        borderTopRightRadius: '16px',
        width: '100%',
        overflow: 'hidden',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ padding: '1rem 1.15rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{title}</h3>
        <button onClick={onClose} type="button" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#94a3af', fontSize: '1rem' }}>✕</button>
      </div>
      <form onSubmit={handleSave}>
        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <input
            ref={nameInputRef}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name *"
            style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.9rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box' }}
          />
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description (optional)"
            style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.9rem', borderRadius: '8px', border: '1px solid #e2e8f0', boxSizing: 'border-box', resize: 'none' }}
          />
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#475569' }}>
            <input type="checkbox" checked={autoGenerateCode} onChange={(e) => onToggleAutoGenerate(e.target.checked)} />
            <span>Auto-generate code</span>
          </label>
          {!autoGenerateCode && (
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="Code *"
              style={{ width: '100%', padding: '0.6rem 0.75rem', fontSize: '0.9rem', borderRadius: '8px', border: codeExists ? '1px solid #ef4444' : '1px solid #e2e8f0', boxSizing: 'border-box' }}
            />
          )}
        </div>
        <div style={{ padding: '0.85rem 1.15rem', borderTop: '1px solid #f1f5f9', display: 'flex', gap: '0.5rem' }}>
          <Button type="button" variant="secondary" onClick={onClose} disabled={saving} style={{ flex: 1 }}>Cancel</Button>
          <Button
            type="submit"
            variant="primary"
            disabled={saving || !name.trim() || (!autoGenerateCode && !code.trim()) || (!autoGenerateCode && codeExists) || (!autoGenerateCode && validatingCode)}
            style={{ flex: 1 }}
          >
            {saving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </form>
    </div>
  </div>
);
