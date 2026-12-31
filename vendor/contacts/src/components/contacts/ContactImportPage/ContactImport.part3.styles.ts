import React from 'react';

export const contactImportStylesPart3 = {

  btnPrimaryOutline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#0284c7',
    cursor: 'pointer',
  } as React.CSSProperties,

  // Tables
  tableScrollContainer: {
    maxHeight: '420px',
    overflowY: 'auto',
    overflowX: 'auto',
  } as React.CSSProperties,

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.825rem',
    textAlign: 'left',
  } as React.CSSProperties,

  theadSticky: {
    position: 'sticky',
    top: 0,
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
    zIndex: 10,
  } as React.CSSProperties,

  th: {
    padding: '0.6rem 1rem',
    color: '#475569',
    fontWeight: 600,
  } as React.CSSProperties,

  thCenter: {
    padding: '0.6rem 1rem',
    color: '#475569',
    fontWeight: 600,
    textAlign: 'center',
  } as React.CSSProperties,

  trEven: {
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  trOdd: {
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: '#fcfcfc',
  } as React.CSSProperties,

  td: {
    padding: '0.6rem 1rem',
  } as React.CSSProperties,

  tdCenter: {
    padding: '0.6rem 1rem',
    textAlign: 'center',
  } as React.CSSProperties,

  tdRowNumberError: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#dc2626',
  } as React.CSSProperties,

  tdRowNumberWarn: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#ea580c',
  } as React.CSSProperties,

  tdRowNumberSuccess: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#16a34a',
  } as React.CSSProperties,

  tdFieldName: {
    padding: '0.6rem 1rem',
    fontWeight: 600,
    color: '#0f172a',
  } as React.CSSProperties,

  tdValueMonospace: {
    padding: '0.6rem 1rem',
    color: '#64748b',
    wordBreak: 'break-all',
    fontFamily: 'monospace',
    fontSize: '0.775rem',
  } as React.CSSProperties,

  tdErrorMessage: {
    padding: '0.6rem 1rem',
    color: '#b91c1c',
  } as React.CSSProperties,

  sheetTagBadge: {
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.725rem',
    fontWeight: 600,
    backgroundColor: '#f1f5f9',
    color: '#475569',
  } as React.CSSProperties,

  actionIconBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '0.3rem',
    borderRadius: '4px',
  } as React.CSSProperties,

  emptyStateTd: {
    padding: '3rem',
    textAlign: 'center',
    color: '#64748b',
  } as React.CSSProperties,

  emptyStateCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  emptyStateTitle: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: '#16a34a',
  } as React.CSSProperties,

  emptyStateSubtitle: {
    fontSize: '0.8rem',
    color: '#94a3b8',
  } as React.CSSProperties,

  // Tabs
  tabBtnActive: {
    padding: '0.3rem 0.85rem',
    borderRadius: '8px',
    fontSize: '0.775rem',
    fontWeight: 600,
    border: '1px solid #0284c7',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  tabBtnInactive: {
    padding: '0.3rem 0.85rem',
    borderRadius: '8px',
    fontSize: '0.775rem',
    fontWeight: 600,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  // Dropzone & Staging cards
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,
};
