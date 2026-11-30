import React from 'react';

export const contactListStyles = {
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

  mobileFilterTrigger: {
    height: '40px',
    padding: '0 0.75rem',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    color: '#334155',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    position: 'relative',
  } as React.CSSProperties,

  mobileActiveFilterBadge: {
    position: 'absolute',
    top: '-4px',
    right: '-4px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: 700,
    width: '18px',
    height: '18px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  mobileCardList: {
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
  } as React.CSSProperties,

  mobileAvatarWrap: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 2px 4px rgba(0,0,0,0.06)',
  } as React.CSSProperties,

  mobileFabBtn: {
    position: 'fixed',
    bottom: '24px',
    right: '20px',
    width: '54px',
    height: '54px',
    borderRadius: '50%',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    boxShadow: '0 4px 14px rgba(37,99,235,0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 90,
  } as React.CSSProperties,

  mobileBottomDrawer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.15)',
    zIndex: 10000,
    maxHeight: '85vh',
    display: 'flex',
    flexDirection: 'column',
    animation: 'slideUp 0.25s ease-out',
    padding: '1.25rem',
  } as React.CSSProperties,

  mobileExportBtn: {
    padding: '0.35rem 0.55rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: '#ffffff',
    color: '#0284c7',
    border: '1px solid #bae6fd',
    borderRadius: '8px',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileLinkBtn: {
    padding: '0.35rem 0.55rem',
    fontSize: '0.75rem',
    fontWeight: 600,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: '#ffffff',
    color: '#475569',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileSearchClearBtn: {
    position: 'absolute',
    right: '8px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '2px',
  } as React.CSSProperties,

  mobileFilterBtnActive: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: '#eff6ff',
    border: '1.5px solid #2563eb',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    position: 'relative',
    flexShrink: 0,
  } as React.CSSProperties,

  mobileFilterBtnInactive: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#475569',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    position: 'relative',
    flexShrink: 0,
  } as React.CSSProperties,

  mobileLoadingState: {
    textAlign: 'center',
    padding: '3rem 1rem',
    color: '#64748b',
    fontSize: '0.9rem',
  } as React.CSSProperties,

  mobileEmptyState: {
    textAlign: 'center',
    padding: '2.5rem 1rem',
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    color: '#64748b',
  } as React.CSSProperties,

  mobileIndexBadge: {
    width: '22px',
    height: '22px',
    borderRadius: '50%',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '0.7rem',
    fontWeight: 700,
    flexShrink: 0,
  } as React.CSSProperties,

  mobileEmblem: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    background: 'linear-gradient(135deg, #0284c7 0%, #0369a1 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 4px 10px -2px rgba(2, 132, 199, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
    flexShrink: 0,
  } as React.CSSProperties,

  mobileItemName: {
    fontWeight: 800,
    color: '#0f172a',
    fontSize: '0.925rem',
    letterSpacing: '-0.01em',
    wordBreak: 'break-word',
  } as React.CSSProperties,

  mobileItemMetaRow: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginTop: '3px',
  } as React.CSSProperties,

  mobilePhoneCallLink: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.2rem',
    color: '#0284c7',
    textDecoration: 'none',
  } as React.CSSProperties,

  mobilePhoneWaLink: {
    display: 'inline-flex',
    alignItems: 'center',
    marginLeft: '2px',
    textDecoration: 'none',
  } as React.CSSProperties,

  mobileGstBadge: {
    fontSize: '0.725rem',
    fontWeight: 700,
    color: '#475569',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    padding: '1px 6px',
    borderRadius: '4px',
  } as React.CSSProperties,

  mobileCodeBadge: {
    fontSize: '0.7rem',
    fontWeight: 700,
    backgroundColor: '#f1f5f9',
    color: '#475569',
    padding: '1px 5px',
    borderRadius: '4px',
  } as React.CSSProperties,

  mobilePaginationWrap: {
    marginTop: '1rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  mobileLoadMoreBtn: {
    padding: '0.5rem 1.25rem',
    borderRadius: '8px',
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    color: '#2563eb',
    fontWeight: 700,
    fontSize: '0.8rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    boxShadow: '0 1px 3px rgba(37, 99, 235, 0.08)',
  } as React.CSSProperties,

  mobileDetailBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    zIndex: 99998,
  } as React.CSSProperties,

  mobileDetailDrawer: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '85vh',
    backgroundColor: '#ffffff',
    borderRadius: '24px 24px 0 0',
    boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
    zIndex: 99999,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  } as React.CSSProperties,

  mobileDetailHeader: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  } as React.CSSProperties,

  mobileDetailCloseBtn: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: '#f1f5f9',
    border: 'none',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    color: '#475569',
  } as React.CSSProperties,

  mobileDetailBody: {
    padding: '1.25rem 1.5rem',
    overflowY: 'auto',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  mobileDetailSection: {
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  mobileDetailFooter: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid #f1f5f9',
    display: 'flex',
    gap: '0.75rem',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  mobileViewBtn: {
    flex: 1,
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    border: '1px solid #bfdbfe',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  mobileEditBtn: {
    flex: 1,
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    border: 'none',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.35rem',
  } as React.CSSProperties,

  mobileDeleteBtn: {
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    border: 'none',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  } as React.CSSProperties,

  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '2rem',
    width: '400px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  modalCloseBtn: {
    border: 'none',
    background: 'none',
    fontSize: '1.25rem',
    color: '#94a3b8',
    cursor: 'pointer',
  } as React.CSSProperties,

  modalTitle: {
    margin: 0,
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0f172a',
  } as React.CSSProperties,

  modalDescription: {
    margin: 0,
    fontSize: '0.85rem',
    color: '#64748b',
    lineHeight: 1.4,
  } as React.CSSProperties,

  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  modalFieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  } as React.CSSProperties,

  modalLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,

  modalInput: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  modalAlertDanger: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#ef4444',
    fontSize: '0.8rem',
    fontWeight: 500,
  } as React.CSSProperties,

  modalAlertSuccess: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #d1fae5',
    color: '#059669',
    fontSize: '0.8rem',
    fontWeight: 500,
  } as React.CSSProperties,

  modalFooter: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'flex-end',
    marginTop: '0.5rem',
  } as React.CSSProperties,

  docRowCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  } as React.CSSProperties,

  docNameWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    overflow: 'hidden',
    marginRight: '1rem',
  } as React.CSSProperties,

  docNameText: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#334155',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  docActionsWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexShrink: 0,
  } as React.CSSProperties,

  docViewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    padding: '0.375rem 0.75rem',
    borderRadius: '6px',
    fontWeight: 600,
    textDecoration: 'none',
    border: '1px solid #dbeafe',
    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
    cursor: 'pointer',
  } as React.CSSProperties,

  docDownloadBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    color: '#16a34a',
    backgroundColor: '#f0fdf4',
    padding: '0.375rem 0.75rem',
    borderRadius: '6px',
    fontWeight: 600,
    border: '1px solid #dcfce7',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
  } as React.CSSProperties,

  docChangeBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    fontSize: '0.75rem',
    color: '#dc2626',
    backgroundColor: '#fef2f2',
    padding: '0.375rem 0.75rem',
    borderRadius: '6px',
    fontWeight: 600,
    border: '1px solid #fee2e2',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
  } as React.CSSProperties,

  docUploadLabel: {
    display: 'inline-block',
    padding: '0.5rem 1rem',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 500,
    cursor: 'pointer',
    border: '1px solid #cbd5e1',
  } as React.CSSProperties,

  modalFooterToolbar: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.75rem',
    padding: '1.25rem 1.5rem',
    borderTop: '1px solid #e2e8f0',
    backgroundColor: '#fafbfb',
  } as React.CSSProperties,
};
