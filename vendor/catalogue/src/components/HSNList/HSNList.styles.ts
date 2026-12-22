import React from 'react';

export const hsnStyles: Record<string, React.CSSProperties> = {
  container: { display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' },
  toolbar: {
    display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between',
    gap: '0.75rem', backgroundColor: 'var(--bg-surface, #ffffff)', padding: '0.75rem 1rem',
    borderRadius: '10px', border: '1px solid var(--border-color, #e2e8f0)', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
  },
  tabGroup: {
    display: 'inline-flex', backgroundColor: 'var(--bg-muted, #f1f5f9)', padding: '3px',
    borderRadius: '8px', border: '1px solid var(--border-color, #e2e8f0)',
  },
  tabBtnBase: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '5px 12px',
    fontSize: '0.78rem', fontWeight: 600, borderRadius: '6px', border: 'none', cursor: 'pointer', transition: 'all 0.15s ease',
  },
  tabBtnActive: {
    backgroundColor: 'var(--bg-surface, #ffffff)', color: 'var(--color-primary, #1d4ed8)', boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  tabBtnInactive: { backgroundColor: 'transparent', color: 'var(--text-muted, #64748b)' },
  codeBadge: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontWeight: 700, fontSize: '0.82rem', color: 'var(--color-primary, #1d4ed8)',
    backgroundColor: 'var(--bg-selected, #eff6ff)', padding: '2px 7px', borderRadius: '5px',
    border: '1px solid var(--border-selected, #bfdbfe)', display: 'inline-block',
  },
  tenantCodeBadge: {
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    fontWeight: 700, fontSize: '0.82rem', color: '#15803d', backgroundColor: '#f0fdf4',
    padding: '2px 7px', borderRadius: '5px', border: '1px solid #bbf7d0', display: 'inline-block',
  },
  overrideBtn: {
    display: 'inline-flex', alignItems: 'center', gap: '4px', backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1', borderRadius: '6px', padding: '3px 8px',
    fontSize: '0.72rem', color: '#334155', fontWeight: 600, cursor: 'pointer',
  },
  overrideBadge: {
    fontSize: '0.64rem', fontWeight: 700, backgroundColor: '#fef3c7', color: '#92400e',
    border: '1px solid #fde68a', padding: '1px 5px', borderRadius: '4px',
  },
  backdrop: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(3px)', zIndex: 999,
  },
  sidebar: {
    position: 'fixed', top: 0, right: 0, width: '420px', height: '100vh',
    backgroundColor: 'var(--bg-surface, #ffffff)', boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.15)',
    zIndex: 1000, display: 'flex', flexDirection: 'column', borderLeft: '1px solid #e5e7eb',
  },
  modalHeader: {
    padding: '1rem 1.25rem', borderBottom: '1px solid #e2e8f0', display: 'flex',
    justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#f8fafc',
  },
  modalForm: { padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1, overflowY: 'auto' },
  fieldGroup: { display: 'flex', flexDirection: 'column', gap: '0.25rem' },
  fieldLabel: { fontSize: '0.76rem', fontWeight: 700, color: '#475569' },
  fieldInput: { padding: '0.45rem 0.6rem', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.82rem', outline: 'none' },
  modalFooter: { display: 'flex', gap: '0.75rem', marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid #e2e8f0' },
  mobileContainer: { display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', paddingBottom: '5rem', position: 'relative' },
  mobileTabGroup: { display: 'flex', backgroundColor: '#e2e8f0', padding: '3px', borderRadius: '12px', gap: '2px' },
  mobileSearchInput: {
    width: '100%', padding: '0.65rem 2.25rem', borderRadius: '12px', border: '1px solid #cbd5e1',
    fontSize: '0.85rem', outline: 'none', backgroundColor: '#ffffff', boxSizing: 'border-box',
  },
  mobileCard: {
    padding: '1rem', backgroundColor: '#ffffff', borderRadius: '14px', border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.04)', display: 'flex', flexDirection: 'column', gap: '0.5rem',
  },
  mobileFab: {
    position: 'fixed', bottom: '84px', right: '20px', width: '56px', height: '56px', borderRadius: '28px',
    backgroundColor: '#2563eb', color: '#ffffff', border: 'none', fontSize: '1.75rem', fontWeight: 700,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)', cursor: 'pointer', zIndex: 100,
  },
  mobileSheet: {
    position: 'fixed', bottom: 0, left: 0, right: 0, backgroundColor: '#ffffff',
    borderRadius: '24px 24px 0 0', padding: '1.5rem', zIndex: 1001, boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
    display: 'flex', flexDirection: 'column', gap: '1rem', maxHeight: '85vh', overflowY: 'auto',
  },
};

