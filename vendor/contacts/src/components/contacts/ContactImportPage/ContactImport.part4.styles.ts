import React from 'react';

export const contactImportStylesPart4 = {

  dropzoneArea: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '2px dashed #cbd5e1',
    padding: '3rem 2rem',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  dropzoneAreaActive: {
    backgroundColor: '#e0f2fe',
    borderRadius: '16px',
    border: '2px dashed #0284c7',
    padding: '3rem 2rem',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  dropzoneIconBox: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  errorMessageBanner: {
    padding: '0.9rem 1.25rem',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: '#b91c1c',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  validateActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.75rem',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    transition: 'background-color 0.2s',
    boxShadow: '0 2px 6px rgba(2,132,199,0.25)',
  } as React.CSSProperties,

  statsSummaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  statBox: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
  } as React.CSSProperties,

  tabNavList: {
    display: 'flex',
    borderBottom: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    borderRadius: '12px 12px 0 0',
    padding: '0 1rem',
    gap: '0.5rem',
  } as React.CSSProperties,

  tabItem: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.825rem',
    fontWeight: 600,
    border: 'none',
    borderBottom: '2px solid transparent',
    background: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    color: '#64748b',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  tabItemActive: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.825rem',
    fontWeight: 700,
    border: 'none',
    borderBottom: '2px solid #0284c7',
    background: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    color: '#0284c7',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  bottomActionBar: {
    marginTop: '1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1rem 1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  mobileKpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem',
  } as React.CSSProperties,

  mobileKpiCard: {
    backgroundColor: '#ffffff',
    padding: '0.6rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  } as React.CSSProperties,

  mobileKpiLabel: {
    fontSize: '0.65rem',
    color: '#64748b',
    display: 'block',
  } as React.CSSProperties,

  mobileTabNav: {
    display: 'flex',
    gap: '0.35rem',
    overflowX: 'auto',
    paddingBottom: '0.25rem',
  } as React.CSSProperties,

  mobileFixedBottom: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.5rem',
    zIndex: 100,
  } as React.CSSProperties,

  specGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    fontSize: '0.775rem',
  } as React.CSSProperties,

  specBoxPrimary: {
    padding: '0.75rem',
    backgroundColor: '#f0f9ff',
    borderRadius: '8px',
    border: '1px solid #bae6fd',
  } as React.CSSProperties,

  specBoxSecondary: {
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,
};
