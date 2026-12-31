import React from 'react';

export const contactListStylesPart2 = {

  drawerFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1.25rem',
    marginTop: 'auto',
  } as React.CSSProperties,

  primaryContactSection: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1rem',
    marginTop: '0.5rem',
  } as React.CSSProperties,

  primaryContactHeading: {
    margin: '0 0 1rem 0',
    color: '#1e3a8a',
    fontSize: '1rem',
    fontWeight: 700,
  } as React.CSSProperties,

  // Desktop List Specific
  desktopContainer: {
    padding: '2rem',
    fontFamily: 'Inter, system-ui, sans-serif',
  } as React.CSSProperties,

  desktopCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
    padding: '1.5rem',
  } as React.CSSProperties,

  desktopHeaderActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  desktopExportBtn: {
    padding: '0.5rem 0.95rem',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    color: '#0284c7',
    border: '1px solid #0284c7',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontWeight: 600,
    cursor: 'pointer',
  } as React.CSSProperties,

  desktopLinkBtn: {
    padding: '0.5rem 0.95rem',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    border: '1px solid #cbd5e1',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontWeight: 600,
  } as React.CSSProperties,

  desktopImportBtn: {
    padding: '0.5rem 0.95rem',
    fontSize: '0.85rem',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    border: 'none',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  desktopAddBtn: {
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
  } as React.CSSProperties,

  sidebarHeader: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #f3f4f6',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  sidebarIconWrap: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: '#eff6ff',
    color: '#3b82f6',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 2px 8px rgba(59, 130, 246, 0.08)',
  } as React.CSSProperties,

  sidebarTitle: {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#1f2937',
  } as React.CSSProperties,

  sidebarCloseBtn: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    backgroundColor: '#f3f4f6',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#4b5563',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  sidebarForm: {
    display: 'flex',
    flexDirection: 'column',
    flex: 1,
    overflow: 'hidden',
  } as React.CSSProperties,

  sidebarFormBody: {
    flex: 1,
    overflowY: 'auto',
    padding: '1.5rem',
  } as React.CSSProperties,

  sidebarFormCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  sidebarFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    padding: '1.25rem 1.5rem',
    borderTop: '1px solid #f3f4f6',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  fieldLabelSmall: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.25rem',
  } as React.CSSProperties,

  twoColGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  twoColGridSmall: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
  } as React.CSSProperties,

  cardItem: {
    padding: '1.25rem',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    position: 'relative',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
  } as React.CSSProperties,
};
