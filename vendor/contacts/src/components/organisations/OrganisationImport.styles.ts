import React from 'react';

export const organisationImportStyles = {
  pageDesktop: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  pageMobile: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    width: '100%',
    boxSizing: 'border-box',
    paddingBottom: '90px',
  } as React.CSSProperties,

  headerDesktop: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '1rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 3px 0 rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  headerMobile: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.9rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  } as React.CSSProperties,

  headerLeftGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  } as React.CSSProperties,

  backBtnDesktop: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.4rem',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    color: '#475569',
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  backBtnMobile: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f1f5f9',
    border: 'none',
    color: '#475569',
    padding: '0.45rem',
    borderRadius: '8px',
    cursor: 'pointer',
  } as React.CSSProperties,

  titleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  } as React.CSSProperties,

  iconBadge: {
    width: '40px',
    height: '40px',
    borderRadius: '10px',
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  title: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: 0,
    letterSpacing: '-0.02em',
  } as React.CSSProperties,

  subtitle: {
    fontSize: '0.8rem',
    color: '#64748b',
    margin: 0,
  } as React.CSSProperties,

  headerActions: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  } as React.CSSProperties,

  btnPrimary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: '#0284c7',
    border: 'none',
    color: '#ffffff',
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 2px 4px rgba(2,132,199,0.2)',
  } as React.CSSProperties,

  btnSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#0f172a',
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  btnSecondaryActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: '#0f172a',
    border: '1px solid #cbd5e1',
    color: '#ffffff',
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  mainAreaDesktop: {
    flex: 1,
    padding: '2rem',
    maxWidth: '1400px',
    margin: '0 auto',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  mainAreaMobile: {
    padding: '1rem',
    flex: 1,
  } as React.CSSProperties,

  wizardBarDesktop: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem 2rem',
    marginBottom: '2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 1px 3px 0 rgba(0,0,0,0.02)',
  } as React.CSSProperties,

  wizardStepCircle: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
  } as React.CSSProperties,

  wizardDivider: {
    flex: 1,
    height: '2px',
    backgroundColor: '#e2e8f0',
    margin: '0 1.5rem',
  } as React.CSSProperties,

  card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    overflow: 'hidden',
  } as React.CSSProperties,

  uploadCardDesktop: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '3rem 2rem',
    textAlign: 'center',
    maxWidth: '720px',
    margin: '0 auto',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
  } as React.CSSProperties,

  dropzoneDesktop: {
    border: '2px dashed #cbd5e1',
    borderRadius: '12px',
    padding: '2.5rem 1.5rem',
    backgroundColor: '#fafafa',
    marginBottom: '2rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  dropzoneMobile: {
    border: '2px dashed #cbd5e1',
    borderRadius: '12px',
    padding: '2rem 1rem',
    backgroundColor: '#ffffff',
    marginBottom: '1rem',
    cursor: 'pointer',
    textAlign: 'center',
  } as React.CSSProperties,

  errorBanner: {
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    color: '#dc2626',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  validateBtnPrimary: {
    backgroundColor: '#0284c7',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 2.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s',
    boxShadow: '0 4px 6px -1px rgba(2,132,199,0.3)',
  } as React.CSSProperties,

  validateBtnDisabled: {
    backgroundColor: '#cbd5e1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    padding: '0.85rem 2.5rem',
    fontSize: '0.95rem',
    fontWeight: 700,
    cursor: 'not-allowed',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  statGridDesktop: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '0.85rem',
  } as React.CSSProperties,

  statGridMobile: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem',
  } as React.CSSProperties,

  statBox: {
    backgroundColor: '#ffffff',
    padding: '1rem 1.1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  statLabel: {
    fontSize: '0.75rem',
    color: '#64748b',
    fontWeight: 600,
  } as React.CSSProperties,

  statValDark: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0f172a',
    marginTop: '0.2rem',
  } as React.CSSProperties,

  tabNavHeader: {
    padding: '1rem 1.5rem',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
  } as React.CSSProperties,

  tabBtnDefault: {
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: 'transparent',
    color: '#64748b',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  tabBtnSelected: {
    padding: '0.55rem 1rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  } as React.CSSProperties,

  step3Box: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '3rem 2rem',
    textAlign: 'center',
    maxWidth: '640px',
    margin: '2rem auto',
    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  step3IconCircle: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    backgroundColor: '#f0f9ff',
    color: '#0284c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  } as React.CSSProperties,

  step3Heading: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 0.5rem',
  } as React.CSSProperties,

  step3Text: {
    fontSize: '0.9rem',
    color: '#64748b',
    margin: '0 0 1.5rem',
  } as React.CSSProperties,

  progressBarContainer: {
    backgroundColor: '#f1f5f9',
    height: '14px',
    borderRadius: '999px',
    overflow: 'hidden',
    margin: '1.5rem 0 0.5rem',
  } as React.CSSProperties,

  mobileFixedBottom: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.5rem',
    zIndex: 100,
  } as React.CSSProperties,

  mobileStatCard: {
    backgroundColor: '#ffffff',
    padding: '0.65rem 0.5rem',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  } as React.CSSProperties,

  mobileStatLabel: {
    fontSize: '0.65rem',
    color: '#64748b',
    fontWeight: 600,
  } as React.CSSProperties,

  mobileStatValue: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#0f172a',
  } as React.CSSProperties,

  mobileStatValueError: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#dc2626',
  } as React.CSSProperties,

  mobileStatValueSuccess: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#16a34a',
  } as React.CSSProperties,

  mobileStatValueWarning: {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#d97706',
  } as React.CSSProperties,

  mobileTabGroup: {
    display: 'flex',
    gap: '0.4rem',
    backgroundColor: '#e2e8f0',
    padding: '3px',
    borderRadius: '8px',
  } as React.CSSProperties,

  mobileTabBtnActive: {
    flex: 1,
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    backgroundColor: '#ffffff',
    color: '#0f172a',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileTabBtnInactive: {
    flex: 1,
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    backgroundColor: 'transparent',
    color: '#64748b',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileErrorCard: {
    backgroundColor: '#fffdf5',
    border: '1px solid #fee2e2',
    borderRadius: '8px',
    padding: '0.75rem',
  } as React.CSSProperties,

  mobileDuplicateCard: {
    backgroundColor: '#fffdf5',
    border: '1px solid #fde68a',
    borderRadius: '8px',
    padding: '0.75rem',
  } as React.CSSProperties,

  mobileRemoveBtn: {
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 700,
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileDeduplicateBtn: {
    width: '100%',
    backgroundColor: '#d97706',
    color: '#ffffff',
    border: 'none',
    padding: '0.5rem',
    borderRadius: '6px',
    fontSize: '0.8rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobilePurgeAllBtn: {
    flex: 1,
    backgroundColor: '#dc2626',
    color: '#ffffff',
    border: 'none',
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileDownloadInvalidBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    color: '#0284c7',
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileDownloadUpdatedBtn: {
    flex: 1,
    backgroundColor: '#ffffff',
    border: '1px solid #10b981',
    color: '#10b981',
    padding: '0.45rem',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.3rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileSuccessEmptyState: {
    padding: '2rem 1rem',
    textAlign: 'center',
    color: '#16a34a',
    fontWeight: 700,
  } as React.CSSProperties,

  mobileUploadCard: {
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem 1.25rem',
    textAlign: 'center',
  } as React.CSSProperties,

  mobileUploadIconWrap: {
    width: '52px',
    height: '52px',
    borderRadius: '50%',
    backgroundColor: '#f0f9ff',
    color: '#0284c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1rem',
  } as React.CSSProperties,

  mobileStep3Card: {
    backgroundColor: '#ffffff',
    borderRadius: '14px',
    padding: '2.5rem 1.25rem',
    textAlign: 'center',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  mobileProgressBarBg: {
    backgroundColor: '#f1f5f9',
    height: '10px',
    borderRadius: '999px',
    overflow: 'hidden',
    margin: '1rem 0 0.4rem',
  } as React.CSSProperties,

  mobileProgressBarFill: {
    backgroundColor: '#3b82f6',
    height: '100%',
    borderRadius: '999px',
    transition: 'width 0.3s ease',
  } as React.CSSProperties,

  mobileExecuteBtnActive: {
    width: '100%',
    backgroundColor: '#16a34a',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
  } as React.CSSProperties,

  mobileExecuteBtnDisabled: {
    width: '100%',
    backgroundColor: '#cbd5e1',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.75rem',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'not-allowed',
  } as React.CSSProperties,
};
