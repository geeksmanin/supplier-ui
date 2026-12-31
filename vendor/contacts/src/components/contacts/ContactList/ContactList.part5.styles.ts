import React from 'react';

export const contactListStylesPart5 = {

  mobileEmblem: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px -2px rgba(2, 132, 199, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
    flexShrink: 0,
  } as React.CSSProperties,

  mobileItemName: {
    fontWeight: 800,
    color: '#0f172a',
    fontSize: '0.925rem',
    letterSpacing: '-0.01em',
    wordBreak: 'break-word',
  } as React.CSSProperties,

  mobileItemMetaRow: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: '3px',
  } as React.CSSProperties,

  mobilePhoneCallLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.2rem',
    color: '#0284c7',
    textDecoration: 'none',
  } as React.CSSProperties,

  mobilePhoneWaLink: {
    display: 'inline-flex',
    alignItems: 'center',
    marginLeft: '2px',
    textDecoration: 'none',
  } as React.CSSProperties,

  mobileGstBadge: {
    fontSize: '0.725rem',
    fontWeight: 700,
    color: '#475569',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    padding: '1px 6px',
    borderRadius: '4px',
  } as React.CSSProperties,

  mobileCodeBadge: {
    fontSize: '0.7rem',
    fontWeight: 700,
    backgroundColor: '#f1f5f9',
    color: '#475569',
    padding: '1px 5px',
    borderRadius: '4px',
  } as React.CSSProperties,

  mobilePaginationWrap: {
    marginTop: '1rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  mobileLoadMoreBtn: {
    padding: '0.5rem 1.25rem',
    borderRadius: '8px',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    color: '#2563eb',
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    boxShadow: '0 1px 3px rgba(37, 99, 235, 0.08)',
  } as React.CSSProperties,

  mobileDetailBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 99998,
  } as React.CSSProperties,

  mobileDetailDrawer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85vh',
    backgroundColor: '#ffffff',
    borderRadius: '24px 24px 0 0',
    boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
    zIndex: 99999,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } as React.CSSProperties,

  mobileDetailHeader: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  } as React.CSSProperties,

  mobileDetailCloseBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#f1f5f9',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#475569',
  } as React.CSSProperties,

  mobileDetailBody: {
    padding: '1.25rem 1.5rem',
    overflowY: 'auto',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  mobileDetailSection: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  mobileDetailFooter: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid #f1f5f9',
    display: 'flex',
    gap: '0.75rem',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  mobileViewBtn: {
    flex: 1,
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    border: '1px solid #bfdbfe',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  mobileEditBtn: {
    flex: 1,
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,
};
