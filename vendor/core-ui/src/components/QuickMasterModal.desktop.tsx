import React from 'react';
import { Button } from './Button';
import type { QuickMasterModalViewProps } from './QuickMasterModal.types';

export const QuickMasterModalDesktop: React.FC<QuickMasterModalViewProps> = ({
  title,
  masterTabUrl,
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
  hasValidatedCode,
  handleSave,
}) => (
  <div
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.45)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 99999,
      padding: '1rem',
    }}
    onClick={onClose}
  >
    <div
      style={{
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 20px 45px -10px rgba(15, 23, 42, 0.25), 0 0 0 1px rgba(226, 232, 240, 0.8)',
        width: '100%',
        maxWidth: '460px',
        overflow: 'hidden',
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <div style={{ padding: '1.15rem 1.35rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0f172a' }}>{title}</h3>
          <p style={{ margin: '0.1rem 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>Quick master creation</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {masterTabUrl && (
            <a
              href={masterTabUrl}
              target="_blank"
              rel="noreferrer"
              style={{ fontSize: '0.72rem', color: '#2563eb', textDecoration: 'none', fontWeight: 600, padding: '0.3rem 0.55rem', borderRadius: '6px', backgroundColor: '#eff6ff', border: '1px solid #dbeafe' }}
            >
              Masters ↗
            </a>
          )}
          <button onClick={onClose} type="button" style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#94a3af', padding: '0.35rem', fontSize: '1rem' }}>
            ✕
          </button>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Name <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              ref={nameInputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Information Technology"
              style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.85rem', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none', boxSizing: 'border-box', color: '#0f172a' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
              Description <span style={{ fontSize: '0.7rem', color: '#94a3b8' }}>(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description or purpose..."
              style={{ width: '100%', padding: '0.55rem 0.75rem', fontSize: '0.85rem', borderRadius: '8px', border: '1.5px solid #e2e8f0', outline: 'none', boxSizing: 'border-box', color: '#0f172a', resize: 'none' }}
            />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
              <label style={{ fontSize: '0.78rem', fontWeight: 600, color: '#334155' }}>
                Code {!autoGenerateCode && <span style={{ color: '#ef4444' }}>*</span>}
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                {!autoGenerateCode && validatingCode && <span style={{ fontSize: '0.7rem', color: '#64748b' }}>Checking...</span>}
                {!autoGenerateCode && hasValidatedCode && !validatingCode && (
                  <span style={{ fontSize: '0.7rem', fontWeight: 600, color: codeExists ? '#ef4444' : '#16a34a' }}>
                    {codeExists ? 'Code in use' : 'Available'}
                  </span>
                )}
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.72rem', color: '#475569', cursor: 'pointer', userSelect: 'none', fontWeight: 500 }}>
                  <input type="checkbox" checked={autoGenerateCode} onChange={(e) => onToggleAutoGenerate(e.target.checked)} style={{ cursor: 'pointer', accentColor: '#2563eb' }} />
                  <span>Auto-generate code</span>
                </label>
              </div>
            </div>
            <input
              type="text"
              disabled={autoGenerateCode}
              value={autoGenerateCode ? '' : code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder={autoGenerateCode ? 'Auto-generated by system on save' : 'e.g. IT_TECH'}
              style={{
                width: '100%',
                padding: '0.55rem 0.75rem',
                fontSize: '0.85rem',
                borderRadius: '8px',
                border: !autoGenerateCode && codeExists ? '1.5px solid #ef4444' : '1.5px solid #e2e8f0',
                outline: 'none',
                boxSizing: 'border-box',
                color: autoGenerateCode ? '#94a3b8' : '#0f172a',
                backgroundColor: autoGenerateCode ? '#f8fafc' : '#ffffff',
                fontFamily: 'monospace',
              }}
            />
          </div>
        </div>

        <div style={{ padding: '0.85rem 1.35rem', backgroundColor: '#f8fafc', borderTop: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.7rem', color: '#94a3b8' }}>
            <kbd style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '0.1rem 0.35rem', fontSize: '0.65rem' }}>Esc</kbd>
            <span>Cancel</span>
            <span>•</span>
            <kbd style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', borderRadius: '4px', padding: '0.1rem 0.35rem', fontSize: '0.65rem' }}>↵ Enter</kbd>
            <span>Save</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Button type="button" variant="secondary" onClick={onClose} disabled={saving} style={{ fontSize: '0.82rem', padding: '0.4rem 0.8rem' }}>Cancel</Button>
            <Button
              type="submit"
              variant="primary"
              disabled={saving || !name.trim() || (!autoGenerateCode && !code.trim()) || (!autoGenerateCode && codeExists) || (!autoGenerateCode && validatingCode)}
              style={{ fontSize: '0.82rem', padding: '0.4rem 1rem', fontWeight: 600 }}
            >
              {saving ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  </div>
);
