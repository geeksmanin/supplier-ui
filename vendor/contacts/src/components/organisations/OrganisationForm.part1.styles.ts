import React from 'react';

export const orgFormStylesPart1 = {
  // Desktop Layout
  pageContainer: {
    padding: '1.5rem 2rem',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  headerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #e2e8f0',
    gap: '1rem',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
  } as React.CSSProperties,

  backBtn: {
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    color: '#475569',
    flexShrink: 0,
  } as React.CSSProperties,

  headerActions: {
    display: 'flex',
    gap: '0.6rem',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  } as React.CSSProperties,

  gstinBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: 'var(--color-bg-secondary)',
    border: '1px solid rgba(15, 23, 42, 0.1)',
    borderRadius: '14px',
    padding: '0.3rem 0.65rem',
    marginRight: '0.25rem',
    boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
  } as React.CSSProperties,

  gstinIconWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '5px',
    flexShrink: 0,
  } as React.CSSProperties,

  gstinIconText: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-text-primary)',
    whiteSpace: 'nowrap',
    letterSpacing: '-0.01em',
  } as React.CSSProperties,

  gstinInput: {
    width: '185px',
    height: '32px',
    padding: '0.3rem 0.65rem',
    borderRadius: '10px',
    border: '1px solid rgba(15, 23, 42, 0.14)',
    fontSize: '0.8rem',
    fontWeight: 600,
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
    textTransform: 'uppercase',
    letterSpacing: '0.02em',
    outline: 'none',
    backgroundColor: 'var(--color-bg-primary)',
    color: 'var(--color-text-primary)',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaWrap: {
    backgroundColor: 'var(--color-bg-primary)',
    border: '1px solid rgba(15, 23, 42, 0.14)',
    borderRadius: '10px',
    padding: '2px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '80px',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaImg: {
    height: '26px',
    borderRadius: '7px',
    cursor: 'zoom-in',
    transition: 'transform 0.2s cubic-bezier(0.32, 0.72, 0, 1), box-shadow 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
    backgroundColor: 'var(--color-bg-primary)',
  } as React.CSSProperties,

  refreshBtn: {
    height: '32px',
    width: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'var(--color-bg-subtle)',
    border: '1px solid rgba(15, 23, 42, 0.12)',
    borderRadius: '10px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    color: 'var(--color-text-secondary)',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaInput: {
    height: '32px',
    width: '88px',
    padding: '0.3rem 0.6rem',
    borderRadius: '10px',
    border: '1px solid rgba(15, 23, 42, 0.14)',
    fontSize: '0.8rem',
    fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", system-ui, sans-serif',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  autofillBtn: {
    height: '32px',
    padding: '0 0.85rem',
    fontSize: '0.78rem',
    fontWeight: 600,
    borderRadius: '10px',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  gstinHint: {
    fontSize: '0.725rem',
    color: '#64748b',
    fontStyle: 'italic',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  gstinError: {
    fontSize: '0.725rem',
    color: '#dc2626',
    fontWeight: 600,
  } as React.CSSProperties,

  actionBtn: {
    padding: '0.4rem 0.85rem',
    fontSize: '0.8rem',
    height: '36px',
  } as React.CSSProperties,

  saveBtn: {
    padding: '0.4rem 1rem',
    fontSize: '0.8rem',
    height: '36px',
  } as React.CSSProperties,

  saveIcon: {
    marginRight: '4px',
  } as React.CSSProperties,

  tabsNav: {
    display: 'flex',
    borderBottom: '1px solid #e2e8f0',
    marginBottom: '1.5rem',
    gap: '2rem',
  } as React.CSSProperties,

  tabBtn: {
    padding: '0.75rem 0.25rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    background: 'none',
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,
};
