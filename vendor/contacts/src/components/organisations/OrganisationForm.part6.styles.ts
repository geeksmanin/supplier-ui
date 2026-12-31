import React from 'react';

export const orgFormStylesPart6 = {

  mobileFoundMatchBanner: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '0.35rem',
    padding: '0.35rem 0.6rem',
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '6px',
    fontSize: '0.75rem',
    color: '#065f46',
    fontWeight: 500,
  } as React.CSSProperties,

  mobileLinkedEntryStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.6rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  mobileLinkedCard: {
    backgroundColor: '#f8fafc',
    padding: '0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    marginBottom: '0.5rem',
  } as React.CSSProperties,

  mobileLinkedCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.4rem',
  } as React.CSSProperties,

  mobileAutoLinkedBadge: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    padding: '1px 5px',
    borderRadius: '8px',
    fontSize: '0.65rem',
    fontWeight: 600,
  } as React.CSSProperties,

  mobilePrimaryBtnActive: {
    padding: '2px 6px',
    borderRadius: '10px',
    fontSize: '0.7rem',
    fontWeight: 700,
    border: '1px solid #16a34a',
    backgroundColor: 'rgba(34,197,94,0.15)',
    color: '#15803d',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobilePrimaryBtnInactive: {
    padding: '2px 6px',
    borderRadius: '10px',
    fontSize: '0.7rem',
    fontWeight: 700,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#64748b',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileIconBtn: {
    border: 'none',
    background: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    padding: '2px',
  } as React.CSSProperties,

  mobileLinkedGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.5rem',
    marginTop: '0.4rem',
  } as React.CSSProperties,

  mobileLinkedInput: {
    width: '100%',
    padding: '0.35rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.75rem',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  mobileLinkedMeta: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '0.3rem',
  } as React.CSSProperties,

  mobileTextarea: {
    width: '100%',
    padding: '0.7rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  } as React.CSSProperties,

  mobileStickyBottomFixed: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    padding: '0.75rem 1rem',
    borderTop: '1px solid #cbd5e1',
    display: 'flex',
    gap: '0.75rem',
    zIndex: 9999,
    boxShadow: '0 -2px 10px rgba(0,0,0,0.08)',
  } as React.CSSProperties,

  mobileModalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 11009,
  } as React.CSSProperties,

  mobileModalSheet: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '80vh',
    backgroundColor: '#ffffff',
    boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.15)',
    zIndex: 11010,
    display: 'flex',
    flexDirection: 'column',
    borderTopLeftRadius: '16px',
    borderTopRightRadius: '16px',
    animation: 'slideUp 0.25s ease-out',
    overflowY: 'auto',
  } as React.CSSProperties,

  mobileModalHeader: {
    padding: '1.25rem',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  mobileModalCloseBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileModalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    padding: '1.25rem',
    flex: 1,
  } as React.CSSProperties,

  mobileModalLabel: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.25rem',
  } as React.CSSProperties,
};
