import React from 'react';

export const organisationImportStylesPart2 = {

  wizardStepCircle: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
  } as React.CSSProperties,

  wizardDivider: {
    flex: 1,
    height: '2px',
    backgroundColor: '#e2e8f0',
    margin: '0 1.5rem',
  } as React.CSSProperties,

  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  } as React.CSSProperties,

  uploadCardDesktop: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '3rem 2rem',
    textAlign: 'center',
    maxWidth: '720px',
    margin: '0 auto',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
  } as React.CSSProperties,

  dropzoneDesktop: {
    border: '2px dashed #cbd5e1',
    borderRadius: '12px',
    padding: '2.5rem 1.5rem',
    backgroundColor: '#fafafa',
    marginBottom: '2rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  dropzoneMobile: {
    border: '2px dashed #cbd5e1',
    borderRadius: '12px',
    padding: '2rem 1rem',
    backgroundColor: '#ffffff',
    marginBottom: '1rem',
    cursor: 'pointer',
    textAlign: 'center',
  } as React.CSSProperties,

  errorBanner: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#dc2626',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  validateBtnPrimary: {
    backgroundColor: '#0284c7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 2.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 6px -1px rgba(2,132,199,0.3)',
  } as React.CSSProperties,

  validateBtnDisabled: {
    backgroundColor: '#cbd5e1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 2.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'not-allowed',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  statGridDesktop: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '0.85rem',
  } as React.CSSProperties,

  statGridMobile: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem',
  } as React.CSSProperties,

  statBox: {
    backgroundColor: '#ffffff',
    padding: '1rem 1.1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  statLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: 600,
  } as React.CSSProperties,

  statValDark: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0f172a',
    marginTop: '0.2rem',
  } as React.CSSProperties,

  tabNavHeader: {
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
  } as React.CSSProperties,

  tabBtnDefault: {
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    color: '#64748b',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  tabBtnSelected: {
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  step3Box: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '3rem 2rem',
    textAlign: 'center',
    maxWidth: '640px',
    margin: '2rem auto',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  step3IconCircle: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#f0f9ff',
    color: '#0284c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  } as React.CSSProperties,
};
