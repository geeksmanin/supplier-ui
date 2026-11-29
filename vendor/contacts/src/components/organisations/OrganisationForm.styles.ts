import React from 'react';

export const orgFormStyles = {
  // Desktop Layout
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
    gap: '1rem',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  headerLeft: {
    display: 'flex',
    alignItems: 'center',
  } as React.CSSProperties,

  backBtn: {
    background: '#f1f5f9',
    border: 'none',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    color: '#475569',
    flexShrink: 0,
  } as React.CSSProperties,

  headerActions: {
    display: 'flex',
    gap: '0.6rem',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
  } as React.CSSProperties,

  gstinBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.25rem 0.6rem',
    marginRight: '0.25rem',
  } as React.CSSProperties,

  gstinIconWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexShrink: 0,
  } as React.CSSProperties,

  gstinIconText: {
    fontSize: '0.775rem',
    fontWeight: 700,
    color: '#1e293b',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  gstinInput: {
    width: '165px',
    height: '32px',
    padding: '0.3rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.8rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    outline: 'none',
    backgroundColor: '#ffffff',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaWrap: {
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '2px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: '80px',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaImg: {
    height: '26px',
    borderRadius: '4px',
    cursor: 'zoom-in',
    transition: 'transform 0.2s cubic-bezier(0.32, 0.72, 0, 1), box-shadow 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  refreshBtn: {
    height: '32px',
    width: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '0.85rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  captchaInput: {
    height: '32px',
    width: '85px',
    padding: '0.3rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.8rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  autofillBtn: {
    height: '32px',
    padding: '0 0.75rem',
    fontSize: '0.75rem',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  gstinHint: {
    fontSize: '0.725rem',
    color: '#64748b',
    fontStyle: 'italic',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  gstinError: {
    fontSize: '0.725rem',
    color: '#dc2626',
    fontWeight: 600,
  } as React.CSSProperties,

  actionBtn: {
    padding: '0.4rem 0.85rem',
    fontSize: '0.8rem',
    height: '36px',
  } as React.CSSProperties,

  saveBtn: {
    padding: '0.4rem 1rem',
    fontSize: '0.8rem',
    height: '36px',
  } as React.CSSProperties,

  saveIcon: {
    marginRight: '4px',
  } as React.CSSProperties,

  tabsNav: {
    display: 'flex',
    borderBottom: '1px solid #e2e8f0',
    marginBottom: '1.5rem',
    gap: '2rem',
  } as React.CSSProperties,

  tabBtn: {
    padding: '0.75rem 0.25rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    background: 'none',
    borderTop: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    transition: 'all 0.15s ease',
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

  badgeTag: {
    backgroundColor: '#f1f5f9',
    color: '#475569',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 600,
  } as React.CSSProperties,

  fourColGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
  } as React.CSSProperties,

  gstVerifiedBox: {
    marginTop: '1rem',
    backgroundColor: '#f0fdf4',
    border: '1px solid #bbf7d0',
    borderRadius: '8px',
    padding: '0.85rem 1rem',
    fontSize: '0.85rem',
  } as React.CSSProperties,

  gstVerifiedHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  } as React.CSSProperties,

  gstVerifiedTitle: {
    fontWeight: 700,
    color: '#166534',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  gstOfficialBtn: {
    border: '1px solid #166534',
    backgroundColor: '#ffffff',
    color: '#166534',
    borderRadius: '6px',
    padding: '0.35rem 0.65rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  } as React.CSSProperties,

  gstGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '0.75rem',
    color: '#14532d',
  } as React.CSSProperties,

  editingBanner: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.75rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '6px',
    color: '#1e40af',
    fontSize: '0.85rem',
    fontWeight: 600,
  } as React.CSSProperties,

  editingCancelBtn: {
    border: 'none',
    background: 'none',
    color: '#2563eb',
    cursor: 'pointer',
    fontSize: '0.8rem',
    fontWeight: 600,
    textDecoration: 'underline',
  } as React.CSSProperties,

  smallInput: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  smallInputFlex1: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
    flex: 1,
    minWidth: '120px',
  } as React.CSSProperties,

  smallInputFlex25: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
    flex: 2.5,
    minWidth: '170px',
  } as React.CSSProperties,

  smallInputFlex180: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
    flex: 1,
    minWidth: '180px',
  } as React.CSSProperties,

  smallInputCol200: {
    height: '36px',
    padding: '0.4rem 0.6rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
    width: '200px',
  } as React.CSSProperties,

  primaryBtnUpdate: {
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '6px',
    padding: '0.5rem 0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    height: '36px',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  tableActionRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
    alignItems: 'center',
  } as React.CSSProperties,

  iconEditBtn: {
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'inline-flex',
    alignItems: 'center',
  } as React.CSSProperties,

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

  mobileTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: 0,
  } as React.CSSProperties,

  mobileCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1rem',
    border: '1px solid #e2e8f0',
    marginBottom: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
  } as React.CSSProperties,

  mobileCardTitle: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#0f172a',
    margin: '0 0 0.75rem',
    paddingBottom: '0.5rem',
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,

  mobileFieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  mobileFieldLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,

  mobileSubCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
    marginBottom: '0.5rem',
  } as React.CSSProperties,

  mobileStickyBottom: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.75rem',
    zIndex: 100,
    boxShadow: '0 -4px 12px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  mobileStickyBtn: {
    flex: 1,
  } as React.CSSProperties,

  mobileSubtitle: {
    fontSize: '0.7rem',
    color: '#64748b',
    margin: 0,
  } as React.CSSProperties,

  mobileTabsContainer: {
    display: 'flex',
    gap: '0.5rem',
    marginBottom: '1rem',
    overflowX: 'auto',
    paddingBottom: '0.25rem',
  } as React.CSSProperties,

  mobileTabBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    color: '#64748b',
    fontSize: '0.8rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileTabBtnActive: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.55rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #2563eb',
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    fontSize: '0.8rem',
    fontWeight: 600,
    whiteSpace: 'nowrap',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileInputStack: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    padding: '1.25rem',
    border: '1px solid #e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  mobileInput: {
    width: '100%',
    padding: '0.7rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  mobileInputDisabled: {
    width: '100%',
    padding: '0.7rem 0.85rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    fontSize: '0.9rem',
    outline: 'none',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  mobileSection: {
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #e2e8f0',
  } as React.CSSProperties,

  mobileSectionTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#1e293b',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  mobileSectionCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  } as React.CSSProperties,

  mobileLabelRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.25rem',
  } as React.CSSProperties,

  mobileGovtApiBtn: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    borderRadius: '4px',
    padding: '2px 8px',
    fontSize: '0.7rem',
    fontWeight: 700,
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileSmallInput: {
    width: '100%',
    padding: '0.65rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    fontSize: '0.85rem',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  mobileSearchingText: {
    fontSize: '0.7rem',
    color: '#64748b',
  } as React.CSSProperties,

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

  mobileModalActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
    borderTop: '1px solid #e2e8f0',
    paddingTop: '1rem',
    marginTop: '0.5rem',
  } as React.CSSProperties,

  fieldCol180: {
    width: '180px',
  } as React.CSSProperties,

  fieldCol220: {
    width: '220px',
  } as React.CSSProperties,

  fieldCol200: {
    width: '200px',
  } as React.CSSProperties,

  fieldCol120: {
    position: 'relative',
    width: '120px',
    flexShrink: 0,
  } as React.CSSProperties,

  fieldCol175: {
    width: '175px',
  } as React.CSSProperties,

  fieldFlex1: {
    flex: 1,
    minWidth: '120px',
  } as React.CSSProperties,

  fieldFlex130: {
    flex: 1,
    minWidth: '130px',
  } as React.CSSProperties,

  fieldFlex180: {
    flex: 1,
    minWidth: '180px',
  } as React.CSSProperties,

  fieldFlex2: {
    flex: 2,
    minWidth: '170px',
  } as React.CSSProperties,

  fieldFlex25: {
    flex: 2.5,
    minWidth: '170px',
  } as React.CSSProperties,

  hiddenInput: {
    display: 'none',
  } as React.CSSProperties,

  boldText: {
    fontWeight: 600,
  } as React.CSSProperties,

  fullGridCol: {
    gridColumn: '1 / -1',
  } as React.CSSProperties,

  captchaLoadingText: {
    fontSize: '0.7rem',
    color: '#64748b',
  } as React.CSSProperties,

  captchaFailedText: {
    fontSize: '0.7rem',
    color: '#ef4444',
  } as React.CSSProperties,

  statusIconPending: {
    position: 'absolute',
    right: '8px',
    top: '9px',
    fontSize: '0.75rem',
    color: '#3b82f6',
  } as React.CSSProperties,

  statusIconSuccess: {
    position: 'absolute',
    right: '8px',
    top: '9px',
    fontSize: '0.75rem',
    color: '#22c55e',
  } as React.CSSProperties,

  contactsSearchIndicator: {
    fontSize: '0.7rem',
    color: '#64748b',
  } as React.CSSProperties,

  contactsMatchedCheck: {
    fontWeight: 700,
    color: '#059669',
  } as React.CSSProperties,

  flexBetweenRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.25rem',
  } as React.CSSProperties,

  subSectionHeader: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#1e293b',
    margin: 0,
  } as React.CSSProperties,

  tableHeaderRowBorder: {
    borderBottom: '2px solid #cbd5e1',
  } as React.CSSProperties,

  thPadded: {
    padding: '0.6rem 0.85rem',
    color: '#475569',
    textAlign: 'left',
    fontSize: '0.75rem',
    fontWeight: 600,
  } as React.CSSProperties,

  tdPadded: {
    padding: '0.6rem 0.85rem',
    fontSize: '0.825rem',
    color: '#1e293b',
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,

  captchaEmoji: {
    fontSize: '0.95rem',
  } as React.CSSProperties,

  captchaFlex: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  formCardWrap: {
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  inlineAddBtnWrap: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  } as React.CSSProperties,

  linkedContactLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontWeight: 600,
    color: '#334155',
    backgroundColor: '#f8fafc',
    padding: '0.2rem 0.5rem',
    borderRadius: '6px',
    border: '1px solid #e2e8f0',
    textDecoration: 'none',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  linkedContactName: {
    fontWeight: 600,
    color: '#1e293b',
  } as React.CSSProperties,

  tableInputFull: {
    width: '100%',
    fontSize: '0.8rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    padding: '0.3rem 0.5rem',
    boxSizing: 'border-box',
    outline: 'none',
  } as React.CSSProperties,

  tableActionsCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  } as React.CSSProperties,

  primaryPOCBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBtnActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: '1px solid #16a34a',
    backgroundColor: 'rgba(34,197,94,0.15)',
    color: '#15803d',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBtnInactive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    color: '#64748b',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBadge: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    color: '#15803d',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    marginRight: '4px',
  } as React.CSSProperties,

  autoLinkedBadge: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    padding: '2px 6px',
    borderRadius: '10px',
    fontSize: '0.7rem',
    fontWeight: 600,
  } as React.CSSProperties,

  newContactBadge: {
    backgroundColor: 'rgba(59,130,246,0.1)',
    color: '#1d4ed8',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 600,
  } as React.CSSProperties,

  existingContactText: {
    color: '#94a3b8',
    fontSize: '0.75rem',
  } as React.CSSProperties,

  contactModalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  contactModalFieldWrap: {
    marginBottom: '1.25rem',
  } as React.CSSProperties,
};
