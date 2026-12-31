import React from 'react';

export const contactFormStylesPart3 = {

  orgCardWrap: {
    backgroundColor: '#f8fafc',
    border: '1px solid #cbd5e1',
    borderRadius: '10px',
    padding: '1rem',
    marginBottom: '1.25rem',
  } as React.CSSProperties,

  orgSelectWrap: {
    flex: 2,
    minWidth: '240px',
  } as React.CSSProperties,

  orgInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    flex: 1,
    minWidth: '130px',
  } as React.CSSProperties,

  orgCheckLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  bankSectionWrap: {
    marginTop: '1.5rem',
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

  modalTitle: {
    margin: '0 0 1rem',
    fontSize: '1rem',
    fontWeight: 700,
  } as React.CSSProperties,

  modalFooter: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'flex-end',
  } as React.CSSProperties,

  itemRowFlex: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
    marginBottom: '8px',
  } as React.CSSProperties,

  itemRowCheckLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  addMoreBtn: {
    fontSize: '0.8rem',
    padding: '0.25rem 0.5rem',
  } as React.CSSProperties,

  // Mobile Styles
  mobileContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '12px',
    backgroundColor: '#f8fafc',
    paddingBottom: '80px',
    minHeight: '100vh',
  } as React.CSSProperties,

  mobileTitleBar: {
    padding: '8px 4px',
  } as React.CSSProperties,

  mobileTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    margin: 0,
    color: '#0f172a',
  } as React.CSSProperties,

  mobileSubtitle: {
    fontSize: '0.75rem',
    color: '#64748b',
  } as React.CSSProperties,

  mobileCard: {
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  } as React.CSSProperties,

  mobileCardHeader: {
    fontSize: '0.85rem',
    fontWeight: 700,
    margin: 0,
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '6px',
    color: '#1e293b',
  } as React.CSSProperties,

  mobilePhotoRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  } as React.CSSProperties,

  mobilePhotoTextWrap: {
    display: 'flex',
    flexDirection: 'column',
  } as React.CSSProperties,

  mobilePhotoLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,

  mobileFieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  } as React.CSSProperties,

  mobileFieldLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,

  mobileBetweenHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as React.CSSProperties,

  mobileSectionTitle: {
    fontSize: '0.85rem',
    fontWeight: 700,
    margin: 0,
    color: '#1e293b',
  } as React.CSSProperties,

  mobileSubCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    backgroundColor: '#f8fafc',
    padding: '10px',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
  } as React.CSSProperties,
};
