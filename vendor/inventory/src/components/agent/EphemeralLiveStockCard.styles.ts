import React from 'react';

export const cardStyleDesktop: React.CSSProperties = {
  maxWidth: 580,
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: 14,
  border: '1px solid #D1D7DB',
  boxShadow: '0 4px 16px rgba(0, 0, 0, 0.08)',
  overflow: 'visible',
  margin: '8px 0',
  alignSelf: 'center',
  boxSizing: 'border-box',
  animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
};

export const cardStyleMobile: React.CSSProperties = {
  maxWidth: '100%',
  width: '100%',
  backgroundColor: '#FFFFFF',
  borderRadius: 12,
  border: '1px solid #D1D7DB',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.06)',
  overflow: 'visible',
  margin: '6px 0',
  alignSelf: 'center',
  boxSizing: 'border-box',
  animation: 'fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
};

export const cardStyle: React.CSSProperties = cardStyleDesktop;

export const headerStripStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
  backgroundColor: '#0F766E',
  color: '#FFFFFF',
  borderTopLeftRadius: 13,
  borderTopRightRadius: 13,
};

export const closeBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#FFFFFF',
  cursor: 'pointer',
  padding: 4,
  borderRadius: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  opacity: 0.9,
};

export const actionButtonStyle = (bg: string): React.CSSProperties => ({
  flex: 1,
  padding: '8px 0',
  backgroundColor: bg,
  color: '#FFFFFF',
  border: 'none',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 5,
});
