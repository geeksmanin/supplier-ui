import React from 'react';

export const contactImportStylesPart5 = {

  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '0.75rem',
  } as React.CSSProperties,

  kpiTitlePrimary: {
    fontSize: '0.725rem',
    fontWeight: 600,
    color: '#0369a1',
    display: 'block',
  } as React.CSSProperties,

  kpiTitleSecondary: {
    fontSize: '0.725rem',
    fontWeight: 600,
    color: '#64748b',
    display: 'block',
  } as React.CSSProperties,

  kpiValPrimary: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0284c7',
  } as React.CSSProperties,

  kpiValSecondary: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#64748b',
  } as React.CSSProperties,

  kpiValStrategy: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#0f172a',
    marginTop: '0.3rem',
    display: 'block',
  } as React.CSSProperties,

  step3Container: {
    maxWidth: '680px',
    margin: '3rem auto',
    width: '100%',
    textAlign: 'center',
  } as React.CSSProperties,

  step3Card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '2.5rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  step3IconBox: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  } as React.CSSProperties,

  step3Title: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 0.5rem',
  } as React.CSSProperties,

  step3Subtitle: {
    fontSize: '0.85rem',
    color: '#64748b',
    margin: '0 0 2rem',
  } as React.CSSProperties,

  progressBarBg: {
    width: '100%',
    height: '10px',
    backgroundColor: '#e2e8f0',
    borderRadius: '5px',
    overflow: 'hidden',
    marginBottom: '1rem',
  } as React.CSSProperties,

  step3SummaryBox: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1.5rem',
    marginBottom: '2rem',
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
  } as React.CSSProperties,

  commitBtnSuccess: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.65rem 1.75rem',
    backgroundColor: '#16a34a',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(22,163,74,0.25)',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  commitBtnDisabled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.65rem 1.75rem',
    backgroundColor: '#94a3b8',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'not-allowed',
    boxShadow: '0 2px 6px rgba(22,163,74,0.25)',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  codeBlue: {
    color: '#0284c7',
  } as React.CSSProperties,

  chevronDivider: {
    color: '#cbd5e1',
  } as React.CSSProperties,

  iconPrimary: {
    color: '#0284c7',
  } as React.CSSProperties,
};
