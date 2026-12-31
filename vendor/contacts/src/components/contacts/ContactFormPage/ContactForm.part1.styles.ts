import React from 'react';

export const contactFormStylesPart1 = {
  // Desktop Form Layout
  pageContainer: {
    padding: '1.5rem 2rem',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  headerContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1.5rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #e2e8f0',
  } as React.CSSProperties,

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  } as React.CSSProperties,

  backButton: {
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    color: '#475569',
  } as React.CSSProperties,

  headerTitle: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
  } as React.CSSProperties,

  headerSubtitle: {
    fontSize: '0.8rem',
    color: '#64748b',
    margin: '2px 0 0',
  } as React.CSSProperties,

  headerActions: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  } as React.CSSProperties,

  actionBtn: {
    padding: '0.4rem 0.85rem',
    fontSize: '0.8rem',
  } as React.CSSProperties,

  saveBtn: {
    padding: '0.4rem 1rem',
    fontSize: '0.8rem',
  } as React.CSSProperties,

  saveIcon: {
    marginRight: '4px',
  } as React.CSSProperties,

  mainCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.25rem 1.5rem',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  photoRow: {
    marginBottom: '1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  } as React.CSSProperties,

  photoLabel: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#1e293b',
  } as React.CSSProperties,

  photoSubtext: {
    fontSize: '0.75rem',
    color: '#64748b',
  } as React.CSSProperties,

  fieldGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1rem',
  } as React.CSSProperties,

  twoColGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '2rem',
  } as React.CSSProperties,

  inputStyle: {
    width: '100%',
    height: '38px',
    padding: '0.45rem 0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  labelStyle: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.25rem',
  } as React.CSSProperties,

  sectionDiv: {
    marginTop: '1.5rem',
    paddingTop: '1.25rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,

  sectionTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1e293b',
    margin: '0 0 1rem',
  } as React.CSSProperties,

  inlineBox: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  codeError: {
    color: '#ef4444',
    fontSize: '0.75rem',
  } as React.CSSProperties,

  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '4px',
    cursor: 'pointer',
  } as React.CSSProperties,

  reqStar: {
    color: '#ef4444',
  } as React.CSSProperties,

  entryBar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  addressTypeWrap: {
    width: '180px',
  } as React.CSSProperties,

  pincodeWrap: {
    position: 'relative',
    width: '120px',
    flexShrink: 0,
  } as React.CSSProperties,

  postalInput: {
    height: '36px',
    width: '100%',
    padding: '0.4rem 1.75rem 0.4rem 0.6rem',
    borderRadius: '6px',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,
};
