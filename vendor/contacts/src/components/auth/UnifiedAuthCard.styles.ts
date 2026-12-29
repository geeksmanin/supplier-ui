import type React from 'react';

export const createAuthCardStyles = (accent: string, isCustomTheme: boolean, loading: boolean) => ({
  input: {
    width: '100%',
    padding: '0.68rem 0.9rem 0.68rem 2.45rem',
    backgroundColor: '#f8fafc',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '0.86rem',
    color: '#0f172a',
    caretColor: accent,
    outline: 'none',
    boxSizing: 'border-box' as const,
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  label: {
    display: 'block',
    fontSize: '0.76rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.28rem',
  } as React.CSSProperties,

  icon: {
    position: 'absolute' as const,
    left: '0.8rem',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none' as const,
  } as React.CSSProperties,

  primaryBtn: {
    width: '100%',
    padding: '0.76rem 1rem',
    borderRadius: '10px',
    fontSize: '0.88rem',
    fontWeight: 700,
    color: '#ffffff',
    background: isCustomTheme
      ? accent
      : 'linear-gradient(135deg, #059669 0%, #047857 55%, #065f46 100%)',
    border: 'none',
    cursor: loading ? 'not-allowed' : 'pointer',
    opacity: loading ? 0.68 : 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.45rem',
    boxShadow: `0 6px 16px -4px ${accent}55`,
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  modeToggleWrap: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.35rem',
    padding: '0.25rem',
    backgroundColor: '#f1f5f9',
    borderRadius: '10px',
    marginBottom: '0.9rem',
  } as React.CSSProperties,

  errorBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 0.8rem',
    borderRadius: '8px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  infoBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 0.8rem',
    borderRadius: '8px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  verifiedBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 0.85rem',
    borderRadius: '10px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    color: '#065f46',
    fontSize: '0.84rem',
    fontWeight: 700,
  } as React.CSSProperties,

  identifierPill: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.5rem',
    padding: '0.5rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  switchMethodBtn: {
    width: '100%',
    padding: '0.6rem',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#334155',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  otpBox: {
    padding: '0.75rem',
    borderRadius: '10px',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: '0.55rem',
  } as React.CSSProperties,
});
