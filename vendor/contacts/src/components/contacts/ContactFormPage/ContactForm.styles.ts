import React from 'react';

export const contactFormStyles = {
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

  postalStatusLoading: {
    position: 'absolute',
    right: '8px',
    top: '9px',
    fontSize: '0.75rem',
    color: '#3b82f6',
  } as React.CSSProperties,

  postalStatusSuccess: {
    position: 'absolute',
    right: '8px',
    top: '9px',
    fontSize: '0.75rem',
    color: '#22c55e',
  } as React.CSSProperties,

  stateWrap: {
    width: '175px',
  } as React.CSSProperties,

  districtWrap: {
    flex: 1,
    minWidth: '130px',
  } as React.CSSProperties,

  districtInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    flex: 1,
    minWidth: '120px',
  } as React.CSSProperties,

  cityInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    flex: 1,
    minWidth: '120px',
  } as React.CSSProperties,

  areaWrap: {
    flex: 2,
    minWidth: '170px',
  } as React.CSSProperties,

  lineInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    flex: 2.5,
    minWidth: '170px',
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

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    borderRadius: '6px',
  } as React.CSSProperties,

  tableMarginTop: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    borderRadius: '6px',
    marginTop: '0.75rem',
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

  docTypeWrap: {
    width: '220px',
  } as React.CSSProperties,

  fileUploadBtn: {
    backgroundColor: '#ffffff',
    color: '#334155',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '0.45rem 0.85rem',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  } as React.CSSProperties,

  docNameInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    flex: 1,
    minWidth: '180px',
  } as React.CSSProperties,

  badgeTag: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 600,
  } as React.CSSProperties,

  orgSection: {
    marginTop: '2rem',
    paddingTop: '1.5rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,

  orgSectionHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  orgSectionTitle: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
  } as React.CSSProperties,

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

  mobileTwoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px',
  } as React.CSSProperties,

  mobilePinStateCol: {
    display: 'grid',
    gridTemplateColumns: '120px 1fr',
    gap: '6px',
  } as React.CSSProperties,

  mobileStickyBottom: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    backgroundColor: '#ffffff',
    padding: '10px 16px',
    borderTop: '1px solid #e2e8f0',
    display: 'flex',
    gap: '8px',
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  mobileStickyBtn: {
    flex: 1,
  } as React.CSSProperties,

  mobileCheckRow: {
    display: 'flex',
    gap: '12px',
  } as React.CSSProperties,
};
