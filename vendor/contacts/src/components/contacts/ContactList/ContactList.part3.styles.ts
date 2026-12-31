import React from 'react';

export const contactListStylesPart3 = {

  emptyPlaceholder: {
    padding: '2rem',
    textAlign: 'center',
    color: '#64748b',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
  } as React.CSSProperties,

  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    fontSize: '0.875rem',
    color: '#475569',
  } as React.CSSProperties,

  deleteBtnAbsolute: {
    position: 'absolute',
    top: '1rem',
    right: '1rem',
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
  } as React.CSSProperties,

  sectionBorder: {
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1.25rem',
    marginTop: '0.5rem',
  } as React.CSSProperties,

  majorSection: {
    borderTop: '2px solid #e2e8f0',
    paddingTop: '1.5rem',
    marginTop: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  betweenRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as React.CSSProperties,

  flexShrink0: {
    flexShrink: 0,
  } as React.CSSProperties,

  phoneGroupCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.2rem',
  } as React.CSSProperties,

  phoneTagGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  phonePillBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.2rem',
    fontSize: '0.725rem',
    fontWeight: 600,
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    padding: '1px 6px',
    borderRadius: '4px',
    border: '1px solid #bfdbfe',
  } as React.CSSProperties,

  tableActionRow: {
    display: 'flex',
    gap: '0.4rem',
    alignItems: 'center',
  } as React.CSSProperties,

  photoUploadWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
    padding: '1rem',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    border: '1px dashed #cbd5e1',
  } as React.CSSProperties,

  photoCircleWrap: {
    position: 'relative',
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    overflow: 'hidden',
    backgroundColor: '#e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #cbd5e1',
    flexShrink: 0,
  } as React.CSSProperties,

  uploadBtnLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '0.35rem 0.75rem',
    borderRadius: '6px',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#334155',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  // Mobile List Specific
  mobileContainer: {
    padding: '0.5rem 0.25rem 100px 0.25rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    position: 'relative',
  } as React.CSSProperties,

  mobileHeader: {
    marginBottom: '0.5rem',
    padding: '0 0.25rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as React.CSSProperties,

  mobileTitle: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
    letterSpacing: '-0.02em',
  } as React.CSSProperties,

  mobileHeaderActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  mobileIconBtn: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#334155',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileSearchWrap: {
    marginBottom: '0.75rem',
    display: 'flex',
    gap: '0.4rem',
    alignItems: 'center',
  } as React.CSSProperties,

  mobileSearchInput: {
    width: '100%',
    paddingRight: '2rem',
    height: '40px',
    borderRadius: '8px',
  } as React.CSSProperties,
};
