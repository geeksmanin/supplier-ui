import React from 'react';

export const contactImportStylesPart1 = {
  // Page container & layout
  pageContainerDesktop: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  pageContainerMobile: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    paddingBottom: '5rem',
  } as React.CSSProperties,

  headerBarDesktop: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  headerBarMobile: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  } as React.CSSProperties,

  headerLeftRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  } as React.CSSProperties,

  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  } as React.CSSProperties,

  headerIconBadge: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  headerTitle: {
    margin: 0,
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#0f172a',
  } as React.CSSProperties,

  headerSubtitle: {
    margin: 0,
    fontSize: '0.8rem',
    color: '#64748b',
  } as React.CSSProperties,

  downloadTemplateBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: '#0284c7',
    border: '1px solid #0284c7',
    color: '#ffffff',
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    fontSize: '0.825rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    boxShadow: '0 1px 2px rgba(2,132,199,0.2)',
  } as React.CSSProperties,

  stepperBar: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2.5rem',
  } as React.CSSProperties,

  stepperItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  } as React.CSSProperties,

  stepperCircle: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.8rem',
  } as React.CSSProperties,

  stepperTitle: {
    fontSize: '0.85rem',
    fontWeight: 600,
  } as React.CSSProperties,

  stepperDesc: {
    fontSize: '0.725rem',
    color: '#64748b',
  } as React.CSSProperties,

  backBtnDesktop: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    color: '#475569',
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  backBtnMobile: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#475569',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  } as React.CSSProperties,

  mainContentDesktop: {
    padding: '1.5rem 2rem',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  } as React.CSSProperties,

  mainContentMobile: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  step1Container: {
    maxWidth: '960px',
    margin: '0 auto',
    width: '100%',
  } as React.CSSProperties,

  strategySelectTitle: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '0.75rem',
  } as React.CSSProperties,
};
