import React from 'react';

export const contactImportStyles = {
  // Page container & layout
  pageContainerDesktop: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  pageContainerMobile: {
    display: 'flex',
    flexDirection: 'column',
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
    color: '#0f172a',
    paddingBottom: '5rem',
  } as React.CSSProperties,

  headerBarDesktop: {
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

  headerBarMobile: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    position: 'sticky',
    top: 0,
    zIndex: 100,
  } as React.CSSProperties,

  headerLeftRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  } as React.CSSProperties,

  headerTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  } as React.CSSProperties,

  headerIconBadge: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  headerTitle: {
    margin: 0,
    fontSize: '1.2rem',
    fontWeight: 700,
    color: '#0f172a',
  } as React.CSSProperties,

  headerSubtitle: {
    margin: 0,
    fontSize: '0.8rem',
    color: '#64748b',
  } as React.CSSProperties,

  downloadTemplateBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    backgroundColor: '#0284c7',
    border: '1px solid #0284c7',
    color: '#ffffff',
    padding: '0.5rem 0.9rem',
    borderRadius: '8px',
    fontSize: '0.825rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    boxShadow: '0 1px 2px rgba(2,132,199,0.2)',
  } as React.CSSProperties,

  stepperBar: {
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 2rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '2.5rem',
  } as React.CSSProperties,

  stepperItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
  } as React.CSSProperties,

  stepperCircle: {
    width: '28px',
    height: '28px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.8rem',
  } as React.CSSProperties,

  stepperTitle: {
    fontSize: '0.85rem',
    fontWeight: 600,
  } as React.CSSProperties,

  stepperDesc: {
    fontSize: '0.725rem',
    color: '#64748b',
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
    backgroundColor: 'transparent',
    border: 'none',
    color: '#475569',
    padding: '0.25rem',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  } as React.CSSProperties,

  mainContentDesktop: {
    padding: '1.5rem 2rem',
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  } as React.CSSProperties,

  mainContentMobile: {
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  step1Container: {
    maxWidth: '960px',
    margin: '0 auto',
    width: '100%',
  } as React.CSSProperties,

  strategySelectTitle: {
    fontSize: '0.9rem',
    fontWeight: 700,
    color: '#0f172a',
    marginBottom: '0.75rem',
  } as React.CSSProperties,

  strategyGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  } as React.CSSProperties,

  strategyCard: {
    padding: '1rem',
    borderRadius: '10px',
    border: '2px solid #e2e8f0',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  strategyCardActive: {
    padding: '1rem',
    borderRadius: '10px',
    border: '2px solid #0284c7',
    backgroundColor: '#f0f9ff',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  strategyHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.4rem',
  } as React.CSSProperties,

  strategyTitle: {
    fontWeight: 700,
    fontSize: '0.875rem',
    color: '#0369a1',
  } as React.CSSProperties,

  strategyDesc: {
    margin: 0,
    fontSize: '0.775rem',
    color: '#475569',
    lineHeight: 1.4,
  } as React.CSSProperties,

  // Table wrapper & toolbar
  tableHeaderBar: {
    padding: '0.75rem 1.5rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fafafa',
  } as React.CSSProperties,

  tableFilterGroup: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  } as React.CSSProperties,

  filterPillActive: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  filterPillInactive: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  filterLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#64748b',
  } as React.CSSProperties,

  searchContainer: {
    position: 'relative',
    width: '200px',
  } as React.CSSProperties,

  searchIcon: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8',
  } as React.CSSProperties,

  searchInput: {
    width: '100%',
    padding: '0.4rem 0.6rem 0.4rem 2rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.775rem',
    outline: 'none',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  actionsGroup: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  btnSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnDangerOutline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#dc2626',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnDangerFilled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#dc2626',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnWarningFilled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.85rem',
    backgroundColor: '#fff7ed',
    border: '1px solid #fed7aa',
    borderRadius: '6px',
    fontSize: '0.775rem',
    fontWeight: 600,
    color: '#c2410c',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnPrimaryOutline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#0284c7',
    cursor: 'pointer',
  } as React.CSSProperties,

  // Tables
  tableScrollContainer: {
    maxHeight: '420px',
    overflowY: 'auto',
    overflowX: 'auto',
  } as React.CSSProperties,

  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.825rem',
    textAlign: 'left',
  } as React.CSSProperties,

  theadSticky: {
    position: 'sticky',
    top: 0,
    backgroundColor: '#f8fafc',
    borderBottom: '2px solid #e2e8f0',
    zIndex: 10,
  } as React.CSSProperties,

  th: {
    padding: '0.6rem 1rem',
    color: '#475569',
    fontWeight: 600,
  } as React.CSSProperties,

  thCenter: {
    padding: '0.6rem 1rem',
    color: '#475569',
    fontWeight: 600,
    textAlign: 'center',
  } as React.CSSProperties,

  trEven: {
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  trOdd: {
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: '#fcfcfc',
  } as React.CSSProperties,

  td: {
    padding: '0.6rem 1rem',
  } as React.CSSProperties,

  tdCenter: {
    padding: '0.6rem 1rem',
    textAlign: 'center',
  } as React.CSSProperties,

  tdRowNumberError: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#dc2626',
  } as React.CSSProperties,

  tdRowNumberWarn: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#ea580c',
  } as React.CSSProperties,

  tdRowNumberSuccess: {
    padding: '0.6rem 1rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#16a34a',
  } as React.CSSProperties,

  tdFieldName: {
    padding: '0.6rem 1rem',
    fontWeight: 600,
    color: '#0f172a',
  } as React.CSSProperties,

  tdValueMonospace: {
    padding: '0.6rem 1rem',
    color: '#64748b',
    wordBreak: 'break-all',
    fontFamily: 'monospace',
    fontSize: '0.775rem',
  } as React.CSSProperties,

  tdErrorMessage: {
    padding: '0.6rem 1rem',
    color: '#b91c1c',
  } as React.CSSProperties,

  sheetTagBadge: {
    padding: '0.2rem 0.5rem',
    borderRadius: '4px',
    fontSize: '0.725rem',
    fontWeight: 600,
    backgroundColor: '#f1f5f9',
    color: '#475569',
  } as React.CSSProperties,

  actionIconBtn: {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
    padding: '0.3rem',
    borderRadius: '4px',
  } as React.CSSProperties,

  emptyStateTd: {
    padding: '3rem',
    textAlign: 'center',
    color: '#64748b',
  } as React.CSSProperties,

  emptyStateCol: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  emptyStateTitle: {
    fontWeight: 600,
    fontSize: '0.95rem',
    color: '#16a34a',
  } as React.CSSProperties,

  emptyStateSubtitle: {
    fontSize: '0.8rem',
    color: '#94a3b8',
  } as React.CSSProperties,

  // Tabs
  tabBtnActive: {
    padding: '0.3rem 0.85rem',
    borderRadius: '8px',
    fontSize: '0.775rem',
    fontWeight: 600,
    border: '1px solid #0284c7',
    backgroundColor: '#e0f2fe',
    color: '#0369a1',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  tabBtnInactive: {
    padding: '0.3rem 0.85rem',
    borderRadius: '8px',
    fontSize: '0.775rem',
    fontWeight: 600,
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    color: '#475569',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  // Dropzone & Staging cards
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem 1.5rem',
    marginBottom: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  dropzoneArea: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '2px dashed #cbd5e1',
    padding: '3rem 2rem',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  dropzoneAreaActive: {
    backgroundColor: '#e0f2fe',
    borderRadius: '16px',
    border: '2px dashed #0284c7',
    padding: '3rem 2rem',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  dropzoneIconBox: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  errorMessageBanner: {
    padding: '0.9rem 1.25rem',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '8px',
    color: '#b91c1c',
    fontSize: '0.85rem',
    marginBottom: '1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  validateActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.75rem 1.75rem',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    transition: 'background-color 0.2s',
    boxShadow: '0 2px 6px rgba(2,132,199,0.25)',
  } as React.CSSProperties,

  statsSummaryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '1rem',
    marginBottom: '1.5rem',
  } as React.CSSProperties,

  statBox: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem 1.25rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
  } as React.CSSProperties,

  tabNavList: {
    display: 'flex',
    borderBottom: '1px solid #e2e8f0',
    backgroundColor: '#ffffff',
    borderRadius: '12px 12px 0 0',
    padding: '0 1rem',
    gap: '0.5rem',
  } as React.CSSProperties,

  tabItem: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.825rem',
    fontWeight: 600,
    border: 'none',
    borderBottom: '2px solid transparent',
    background: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    color: '#64748b',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  tabItemActive: {
    padding: '0.85rem 1.25rem',
    fontSize: '0.825rem',
    fontWeight: 700,
    border: 'none',
    borderBottom: '2px solid #0284c7',
    background: 'none',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    color: '#0284c7',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  bottomActionBar: {
    marginTop: '1.5rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1rem 1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  mobileKpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '0.5rem',
  } as React.CSSProperties,

  mobileKpiCard: {
    backgroundColor: '#ffffff',
    padding: '0.6rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    textAlign: 'center',
  } as React.CSSProperties,

  mobileKpiLabel: {
    fontSize: '0.65rem',
    color: '#64748b',
    display: 'block',
  } as React.CSSProperties,

  mobileTabNav: {
    display: 'flex',
    gap: '0.35rem',
    overflowX: 'auto',
    paddingBottom: '0.25rem',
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

  specGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '1rem',
    fontSize: '0.775rem',
  } as React.CSSProperties,

  specBoxPrimary: {
    padding: '0.75rem',
    backgroundColor: '#f0f9ff',
    borderRadius: '8px',
    border: '1px solid #bae6fd',
  } as React.CSSProperties,

  specBoxSecondary: {
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  kpiGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: '0.75rem',
  } as React.CSSProperties,

  kpiTitlePrimary: {
    fontSize: '0.725rem',
    fontWeight: 600,
    color: '#0369a1',
    display: 'block',
  } as React.CSSProperties,

  kpiTitleSecondary: {
    fontSize: '0.725rem',
    fontWeight: 600,
    color: '#64748b',
    display: 'block',
  } as React.CSSProperties,

  kpiValPrimary: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0284c7',
  } as React.CSSProperties,

  kpiValSecondary: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#64748b',
  } as React.CSSProperties,

  kpiValStrategy: {
    fontSize: '0.85rem',
    fontWeight: 800,
    color: '#0f172a',
    marginTop: '0.3rem',
    display: 'block',
  } as React.CSSProperties,

  step3Container: {
    maxWidth: '680px',
    margin: '3rem auto',
    width: '100%',
    textAlign: 'center',
  } as React.CSSProperties,

  step3Card: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '2.5rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  step3IconBox: {
    width: '64px',
    height: '64px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 1.5rem',
  } as React.CSSProperties,

  step3Title: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#0f172a',
    margin: '0 0 0.5rem',
  } as React.CSSProperties,

  step3Subtitle: {
    fontSize: '0.85rem',
    color: '#64748b',
    margin: '0 0 2rem',
  } as React.CSSProperties,

  progressBarBg: {
    width: '100%',
    height: '10px',
    backgroundColor: '#e2e8f0',
    borderRadius: '5px',
    overflow: 'hidden',
    marginBottom: '1rem',
  } as React.CSSProperties,

  step3SummaryBox: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1.5rem',
    marginBottom: '2rem',
    backgroundColor: '#f8fafc',
    padding: '1rem',
    borderRadius: '8px',
  } as React.CSSProperties,

  commitBtnSuccess: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.65rem 1.75rem',
    backgroundColor: '#16a34a',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 6px rgba(22,163,74,0.25)',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  commitBtnDisabled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.65rem 1.75rem',
    backgroundColor: '#94a3b8',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontSize: '0.9rem',
    fontWeight: 700,
    cursor: 'not-allowed',
    boxShadow: '0 2px 6px rgba(22,163,74,0.25)',
    transition: 'background-color 0.15s ease',
  } as React.CSSProperties,

  codeBlue: {
    color: '#0284c7',
  } as React.CSSProperties,

  chevronDivider: {
    color: '#cbd5e1',
  } as React.CSSProperties,

  iconPrimary: {
    color: '#0284c7',
  } as React.CSSProperties,
};
