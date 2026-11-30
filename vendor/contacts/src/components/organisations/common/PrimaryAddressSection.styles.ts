import React from 'react';

export const primaryAddressStyles = {
  sectionWrap: {
    marginBottom: '1.25rem',
  } as React.CSSProperties,

  headerWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '0.625rem',
  } as React.CSSProperties,

  title: {
    fontSize: '0.875rem',
    fontWeight: 700,
    color: '#1e293b',
  } as React.CSSProperties,

  // Unified 4-column responsive grid matching Organisation Identity Section
  addressGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '0.75rem',
  } as React.CSSProperties,

  gridRow1: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
  } as React.CSSProperties,

  gridRow2: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
    gap: '0.75rem',
  } as React.CSSProperties,

  compactInput: {
    width: '100%',
    height: '32px',
    padding: '0.2rem 0.6rem',
    fontSize: '0.8rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
    outline: 'none',
  } as React.CSSProperties,

  compactInputError: {
    width: '100%',
    height: '32px',
    padding: '0.2rem 0.6rem',
    fontSize: '0.8rem',
    borderRadius: '6px',
    border: '1px solid #ef4444',
    backgroundColor: '#fef2f2',
    color: '#0f172a',
    boxSizing: 'border-box',
    outline: 'none',
  } as React.CSSProperties,

  mobileInput: {
    width: '100%',
    height: '38px',
    padding: '0 0.625rem',
    fontSize: '0.8125rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
    outline: 'none',
  } as React.CSSProperties,

  mobileInputError: {
    width: '100%',
    height: '38px',
    padding: '0 0.625rem',
    fontSize: '0.8125rem',
    borderRadius: '6px',
    border: '1px solid #ef4444',
    backgroundColor: '#fef2f2',
    color: '#0f172a',
    boxSizing: 'border-box',
    outline: 'none',
  } as React.CSSProperties,

  mobileGrid2: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.5rem',
  } as React.CSSProperties,

  compactLabel: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.2rem',
  } as React.CSSProperties,

  pinDetectingWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.6875rem',
    color: '#2563eb',
    fontWeight: 600,
  } as React.CSSProperties,

  pinInput: {
    width: '100%',
    height: '32px',
    padding: '0.2rem 0.6rem',
    fontSize: '0.8rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxSizing: 'border-box',
    outline: 'none',
    fontFamily: 'monospace',
    letterSpacing: '0.05em',
  } as React.CSSProperties,

  subSectionWrap: {
    marginTop: '0.875rem',
    paddingTop: '0.75rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,

  subSectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
  } as React.CSSProperties,

  subSectionHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.375rem',
  } as React.CSSProperties,

  subSectionTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#334155',
  } as React.CSSProperties,

  countBadge: {
    fontSize: '0.6875rem',
    fontWeight: 600,
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    padding: '1px 7px',
    borderRadius: '10px',
    border: '1px solid #bfdbfe',
  } as React.CSSProperties,

  addToggleBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '3px 8px',
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,

  drawerBox: {
    backgroundColor: '#f8fafc',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  drawerHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.625rem',
  } as React.CSSProperties,

  drawerTitle: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#2563eb',
  } as React.CSSProperties,

  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#64748b',
    padding: '2px',
    display: 'flex',
    alignItems: 'center',
  } as React.CSSProperties,

  drawerRow1: {
    display: 'grid',
    gridTemplateColumns: '180px 1.5fr 1fr',
    gap: '0.625rem',
    marginBottom: '0.625rem',
  } as React.CSSProperties,

  drawerRow2: {
    display: 'grid',
    gridTemplateColumns: '120px 1fr 1fr 1.2fr auto',
    gap: '0.625rem',
    alignItems: 'flex-end',
  } as React.CSSProperties,

  saveBtnActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0 0.75rem',
    height: '32px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#ffffff',
    backgroundColor: '#2563eb',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,

  saveBtnDisabled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    padding: '0 0.75rem',
    height: '32px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#94a3b8',
    backgroundColor: '#e2e8f0',
    border: 'none',
    borderRadius: '6px',
    cursor: 'not-allowed',
  } as React.CSSProperties,

  cancelBtn: {
    padding: '0 0.625rem',
    height: '32px',
    fontSize: '0.75rem',
    fontWeight: 500,
    color: '#475569',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    cursor: 'pointer',
  } as React.CSSProperties,

  tableWrap: {
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.75rem',
    textAlign: 'left',
  } as React.CSSProperties,

  tableHeaderRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
  } as React.CSSProperties,

  th: {
    padding: '6px 10px',
    fontWeight: 600,
    color: '#64748b',
  } as React.CSSProperties,

  thRight: {
    padding: '6px 10px',
    fontWeight: 600,
    color: '#64748b',
    textAlign: 'right',
  } as React.CSSProperties,

  td: {
    padding: '6px 10px',
    color: '#0f172a',
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,

  tdRight: {
    padding: '6px 10px',
    textAlign: 'right',
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,

  iconEditBtn: {
    background: 'none',
    border: 'none',
    color: '#2563eb',
    cursor: 'pointer',
    padding: '3px',
    borderRadius: '4px',
  } as React.CSSProperties,

  iconTrashBtn: {
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    padding: '3px',
    borderRadius: '4px',
  } as React.CSSProperties,

  mobileCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '6px',
    padding: '8px 10px',
    marginBottom: '6px',
  } as React.CSSProperties,

  typeBadge: {
    fontSize: '0.6875rem',
    fontWeight: 700,
    padding: '1px 6px',
    borderRadius: '4px',
    backgroundColor: '#f8fafc',
    color: '#2563eb',
    border: '1px solid #cbd5e1',
  } as React.CSSProperties,

  errorText: {
    fontSize: '0.6875rem',
    color: '#ef4444',
    marginTop: 2,
  } as React.CSSProperties,

  line1Text: {
    fontSize: '0.75rem',
    fontWeight: 500,
    color: '#0f172a',
  } as React.CSSProperties,

  line2Text: {
    fontSize: '0.6875rem',
    color: '#64748b',
  } as React.CSSProperties,

  metaText: {
    fontSize: '0.6875rem',
    color: '#475569',
    marginTop: 2,
  } as React.CSSProperties,
};
