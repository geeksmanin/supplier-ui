import type React from 'react';


export const fullscreenRootStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  width: '100vw',
  height: '100dvh',
  backgroundColor: '#F0F2F5',
  zIndex: 10000,
  display: 'flex',
  flexDirection: 'column',
  boxSizing: 'border-box',
  overflow: 'hidden',
  animation: 'slideInFromRight 0.22s cubic-bezier(0.25, 0.1, 0.25, 1)',
};

export const emeraldHeaderStyle: React.CSSProperties = {
  backgroundColor: '#008069',
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingTop: 'calc(0.5rem + env(safe-area-inset-top, 0px))',
  paddingBottom: '0.5rem',
  paddingLeft: '16px',
  paddingRight: '16px',
  minHeight: 'calc(52px + env(safe-area-inset-top, 0px))',
  boxSizing: 'border-box',
  flexShrink: 0,
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.18)',
  zIndex: 10,
};

export const backBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#FFFFFF',
  cursor: 'pointer',
  padding: 6,
  margin: -6,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const headerTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 18,
  fontWeight: 700,
  color: '#FFFFFF',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const headerSubtitleStyle: React.CSSProperties = {
  fontSize: 12,
  color: 'rgba(255, 255, 255, 0.85)',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const closeBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#FFFFFF',
  cursor: 'pointer',
  padding: 6,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

export const scrollContentStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  WebkitOverflowScrolling: 'touch',
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
  boxSizing: 'border-box',
  paddingBottom: 'calc(24px + env(safe-area-inset-bottom, 0px))',
};

export const profileCardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 16,
  padding: '24px 18px',
  border: '1px solid #E2E8F0',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
};

