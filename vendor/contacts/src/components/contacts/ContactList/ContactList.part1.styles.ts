import React from 'react';

export const contactListStylesPart1 = {
  // Master Create Drawer & Overlays
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.15)',
    backdropFilter: 'blur(4px)',
    zIndex: 9999,
  } as React.CSSProperties,

  drawer: {
    position: 'fixed',
    top: 0,
    right: 0,
    left: 'auto',
    transform: 'none',
    width: '460px',
    height: '100vh',
    maxHeight: '100vh',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
    zIndex: 10000,
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e5e7eb',
    animation: 'slideInRight 0.25s ease-out',
  } as React.CSSProperties,

  drawerHeader: {
    padding: '1.5rem',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '0',
    borderTopRightRadius: '0',
  } as React.CSSProperties,

  drawerIconWrap: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    backgroundColor: '#f5f3ff',
    color: '#6366f1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.08)',
  } as React.CSSProperties,

  drawerTitle: {
    margin: 0,
    fontSize: '1.125rem',
    fontWeight: 700,
    color: '#1f2937',
  } as React.CSSProperties,

  drawerSubtitle: {
    fontSize: '0.8rem',
    color: '#6b7280',
    marginTop: '0.15rem',
    display: 'inline-block',
  } as React.CSSProperties,

  drawerCloseBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#f3f4f6',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#4b5563',
    fontSize: '1rem',
    fontWeight: 'bold',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  drawerForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    padding: '1.5rem',
    flex: 1,
    overflowY: 'auto',
  } as React.CSSProperties,

  fieldLabel: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.375rem',
  } as React.CSSProperties,

  fieldLabelMedium: {
    display: 'block',
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#334155',
    marginBottom: '0.375rem',
  } as React.CSSProperties,

  logoPreviewWrap: {
    width: '60px',
    height: '60px',
    borderRadius: '12px',
    border: '2px dashed #cbd5e1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#f8fafc',
  } as React.CSSProperties,

  logoImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  } as React.CSSProperties,

  noLogoText: {
    fontSize: '0.75rem',
    color: '#64748b',
    textAlign: 'center',
  } as React.CSSProperties,

  fileInput: {
    fontSize: '0.875rem',
  } as React.CSSProperties,

  twoColRow: {
    display: 'flex',
    gap: '1rem',
  } as React.CSSProperties,

  flex1Col: {
    flex: 1,
  } as React.CSSProperties,

  statusValidating: {
    display: 'block',
    color: '#f59e0b',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    fontWeight: 600,
  } as React.CSSProperties,

  statusError: {
    display: 'block',
    color: '#ef4444',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    fontWeight: 600,
  } as React.CSSProperties,

  statusSuccess: {
    display: 'block',
    color: '#10b981',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    fontWeight: 600,
  } as React.CSSProperties,

  textarea: {
    width: '100%',
    padding: '0.625rem 0.875rem',
    borderRadius: '6px',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#1f2937',
    fontSize: '0.9rem',
    outline: 'none',
    transition: 'border-color 0.15s ease',
    minHeight: '85px',
    resize: 'vertical',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
  } as React.CSSProperties,
};
