import React from 'react';

export const organisationImportStylesPart3 = {

  step3Heading: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 0.5rem',
  } as React.CSSProperties,

  step3Text: {
    fontSize: '0.9rem',
    color: '#64748b',
    margin: '0 0 1.5rem',
  } as React.CSSProperties,

  progressBarContainer: {
    backgroundColor: '#f1f5f9',
    height: '14px',
    borderRadius: '999px',
    overflow: 'hidden',
    margin: '1.5rem 0 0.5rem',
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

  mobileStatCard: {
    backgroundColor: '#ffffff',
    padding: '0.65rem 0.5rem',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  } as React.CSSProperties,

  mobileStatLabel: {
    fontSize: '0.65rem',
    color: '#64748b',
    fontWeight: 600,
  } as React.CSSProperties,

  mobileStatValue: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#0f172a',
  } as React.CSSProperties,

  mobileStatValueError: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#dc2626',
  } as React.CSSProperties,

  mobileStatValueSuccess: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#16a34a',
  } as React.CSSProperties,

  mobileStatValueWarning: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#d97706',
  } as React.CSSProperties,

  mobileTabGroup: {
    display: 'flex',
    gap: '0.4rem',
    backgroundColor: '#e2e8f0',
    padding: '3px',
    borderRadius: '8px',
  } as React.CSSProperties,

  mobileTabBtnActive: {
    flex: 1,
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileTabBtnInactive: {
    flex: 1,
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileErrorCard: {
    backgroundColor: '#fffdf5',
    border: '1px solid #fee2e2',
    borderRadius: '8px',
    padding: '0.75rem',
  } as React.CSSProperties,

  mobileDuplicateCard: {
    backgroundColor: '#fffdf5',
    border: '1px solid #fde68a',
    borderRadius: '8px',
    padding: '0.75rem',
  } as React.CSSProperties,

  mobileRemoveBtn: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileDeduplicateBtn: {
    width: '100%',
    backgroundColor: '#d97706',
    color: '#ffffff',
    border: 'none',
    padding: '0.5rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobilePurgeAllBtn: {
    flex: 1,
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileDownloadInvalidBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#0284c7',
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,
};
