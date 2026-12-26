import type React from 'react';

export const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.65)',
  backdropFilter: 'blur(4px)',
  zIndex: 9999,
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  boxSizing: 'border-box',
};

export const sheetContainerStyle: React.CSSProperties = {
  width: '100%',
  maxHeight: '85vh',
  backgroundColor: '#FFFFFF',
  borderRadius: '16px 16px 0 0',
  boxShadow: '0 -10px 25px -5px rgba(0, 0, 0, 0.15)',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  animation: 'slideUpMobile 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
};

export const grabberWrapStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  padding: '10px 0 4px',
  backgroundColor: '#F8FAFC',
};

export const grabberBarStyle: React.CSSProperties = {
  width: 36,
  height: 4,
  borderRadius: 2,
  backgroundColor: '#CBD5E1',
};

export const sheetHeaderStyle: React.CSSProperties = {
  padding: '10px 16px 14px',
  borderBottom: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  backgroundColor: '#F8FAFC',
};

export const headerTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 15,
  fontWeight: 700,
  color: '#0F172A',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const headerSubStyle: React.CSSProperties = {
  fontSize: 11.5,
  color: '#64748B',
  whiteSpace: 'nowrap',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

export const flexRowGap4Style: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 4,
};

export const contentBodyStyle: React.CSSProperties = {
  padding: '14px 16px',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

export const totalBannerStyle: React.CSSProperties = {
  padding: '12px 14px',
  backgroundColor: '#0F766E',
  borderRadius: 12,
  color: '#FFFFFF',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  boxShadow: '0 2px 4px rgba(15, 118, 110, 0.2)',
};

export const areaListWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

export const footerBarStyle: React.CSSProperties = {
  padding: '10px 16px calc(12px + max(env(safe-area-inset-bottom, 0px), var(--sab, 0px)))',
  borderTop: '1px solid #E2E8F0',
  backgroundColor: '#F8FAFC',
  display: 'flex',
  gap: 8,
  boxSizing: 'border-box',
};

export const actionBtnBaseStyle: React.CSSProperties = {
  flex: 1,
  minHeight: 44,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 4,
  color: '#FFFFFF',
  borderRadius: 10,
  fontSize: 12.5,
  fontWeight: 700,
  border: 'none',
  cursor: 'pointer',
};

export const actionBtnInStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#008069',
};

export const actionBtnOutStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#DC2626',
};

export const actionBtnTransferStyle: React.CSSProperties = {
  ...actionBtnBaseStyle,
  backgroundColor: '#2563EB',
};

export const closeBtnStyle: React.CSSProperties = {
  minHeight: 44,
  padding: '0 14px',
  backgroundColor: '#FFFFFF',
  color: '#475569',
  borderRadius: 10,
  fontSize: 12,
  fontWeight: 600,
  border: '1px solid #CBD5E1',
  cursor: 'pointer',
};

