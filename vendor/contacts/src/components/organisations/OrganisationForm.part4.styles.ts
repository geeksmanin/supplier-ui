import React from 'react';

export const orgFormStylesPart4 = {

  linkedGridBar: {
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    padding: '1rem',
    marginBottom: '1.25rem',
    display: 'grid',
    gridTemplateColumns: 'minmax(180px, 1.2fr) minmax(130px, 1fr) minmax(130px, 1fr) minmax(120px, 1fr) minmax(150px, 1fr) auto auto',
    gap: '0.75rem',
    alignItems: 'end',
  } as React.CSSProperties,

  linkedInput: {
    width: '100%',
    padding: '0.6rem 0.75rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  dropdownOverlay: {
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    maxHeight: '200px',
    overflowY: 'auto',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    zIndex: 100,
    marginTop: '2px',
  } as React.CSSProperties,

  dropdownItem: {
    padding: '0.5rem 0.75rem',
    cursor: 'pointer',
    fontSize: '0.8rem',
    borderBottom: '1px solid #f1f5f9',
    color: '#1e293b',
  } as React.CSSProperties,

  dropdownCreateItem: {
    padding: '0.6rem 0.75rem',
    cursor: 'pointer',
    fontSize: '0.825rem',
    fontWeight: 700,
    color: '#1d4ed8',
    backgroundColor: '#eff6ff',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  } as React.CSSProperties,

  emptyLinkedBox: {
    padding: '1.5rem',
    textAlign: 'center',
    color: '#94a3b8',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px dashed #cbd5e1',
  } as React.CSSProperties,

  textarea: {
    width: '100%',
    padding: '0.65rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.875rem',
    outline: 'none',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  } as React.CSSProperties,

  modalDarkOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    zIndex: 999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.5rem',
    width: '400px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  } as React.CSSProperties,

  modalWideCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.5rem',
    width: '480px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
  } as React.CSSProperties,

  modalCardTitle: {
    margin: '0 0 1rem',
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#0f172a',
  } as React.CSSProperties,

  modalLabel: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.35rem',
  } as React.CSSProperties,

  modalInput: {
    width: '100%',
    padding: '0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.875rem',
    marginBottom: '1.25rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  modalFieldInput: {
    width: '100%',
    padding: '0.5rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  badgeSuccess: {
    backgroundColor: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '6px',
    fontSize: '0.75rem',
    color: '#065f46',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    marginTop: '0.35rem',
    padding: '0.35rem 0.65rem',
  } as React.CSSProperties,

  // Mobile Styles
  mobileContainer: {
    padding: '1rem',
    width: '100%',
    boxSizing: 'border-box',
    paddingBottom: '5rem',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
  } as React.CSSProperties,

  mobileTopNav: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    marginBottom: '1.25rem',
    backgroundColor: '#ffffff',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  mobileBackBtn: {
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    color: '#475569',
  } as React.CSSProperties,
};
