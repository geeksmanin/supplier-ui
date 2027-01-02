import React from 'react';

export const orgFormStylesPart2 = {

  mainCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.25rem 1.5rem',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  bannerWrap: {
    marginBottom: '1.25rem',
  } as React.CSSProperties,

  fieldGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '0.75rem',
  } as React.CSSProperties,

  twoColGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.75rem',
  } as React.CSSProperties,

  inputStyle: {
    width: '100%',
    height: '32px',
    padding: '0.2rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.8rem',
    outline: 'none',
    boxSizing: 'border-box',
    backgroundColor: '#ffffff',
    color: '#0f172a',
  } as React.CSSProperties,

  selectStyle: {
    height: '32px',
    fontSize: '0.8rem',
  } as React.CSSProperties,

  entrySelectStyle: {
    height: '36px',
    fontSize: '0.85rem',
  } as React.CSSProperties,

  labelStyle: {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '0.2rem',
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

  sectionTitleWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  inlineBox: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  checkLabel: {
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

  postalInput: {
    height: '36px',
    width: '100%',
    padding: '0.4rem 1.75rem 0.4rem 0.6rem',
    borderRadius: '6px',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    borderRadius: '6px',
  } as React.CSSProperties,

  tableHeaderRow: {
    backgroundColor: '#f1f5f9',
    textAlign: 'left',
  } as React.CSSProperties,

  th: {
    padding: '0.5rem',
  } as React.CSSProperties,

  thRight: {
    padding: '0.5rem',
    textAlign: 'right',
  } as React.CSSProperties,

  td: {
    padding: '0.5rem',
  } as React.CSSProperties,

  tdBold: {
    padding: '0.5rem',
    fontWeight: 600,
  } as React.CSSProperties,

  tdRight: {
    padding: '0.5rem',
    textAlign: 'right',
  } as React.CSSProperties,

  tr: {
    borderBottom: '1px solid #e2e8f0',
  } as React.CSSProperties,

  trashBtn: {
    border: 'none',
    background: 'none',
    color: '#ef4444',
    cursor: 'pointer',
  } as React.CSSProperties,

  primaryBtnAdd: {
    backgroundColor: '#1a56db',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    height: '36px',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  modalOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 200,
  } as React.CSSProperties,

  modalBox: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.5rem',
    width: '360px',
    boxShadow: '0 8px 30px rgba(0,0,0,0.15)',
  } as React.CSSProperties,
};
