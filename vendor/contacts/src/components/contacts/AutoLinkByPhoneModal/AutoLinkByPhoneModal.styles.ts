import React from 'react';

export const autoLinkStyles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '1rem',
  } as React.CSSProperties,

  modalDialog: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '860px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
    display: 'flex',
    flexDirection: 'column',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,

  header: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fafaf9',
  } as React.CSSProperties,

  headerTitleGroup: { display: 'flex', alignItems: 'center', gap: '0.75rem' } as React.CSSProperties,

  headerIcon: {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    backgroundColor: '#e0f2fe',
    color: '#0284c7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  title: { fontSize: '1.2rem', fontWeight: 700, color: '#0f172a', margin: 0 } as React.CSSProperties,
  subtitle: { fontSize: '0.8rem', color: '#64748b', margin: '0.2rem 0 0 0' } as React.CSSProperties,

  closeBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#94a3b8',
    padding: '0.35rem',
    borderRadius: '6px',
  } as React.CSSProperties,

  tabSelector: {
    padding: '0.75rem 1.5rem 0 1.5rem',
    backgroundColor: '#fafaf9',
    borderBottom: '1px solid #e2e8f0',
    display: 'flex',
    gap: '0.75rem',
  } as React.CSSProperties,

  tabBtn: (active: boolean): React.CSSProperties => ({
    padding: '0.6rem 1.1rem',
    fontSize: '0.875rem',
    fontWeight: 600,
    border: 'none',
    borderBottom: active ? '2px solid #0284c7' : '2px solid transparent',
    color: active ? '#0284c7' : '#64748b',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
  }),

  tabBadge: {
    backgroundColor: '#0284c7',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '0.1rem 0.4rem',
    borderRadius: '999px',
    marginLeft: '0.2rem',
  } as React.CSSProperties,

  body: { padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' } as React.CSSProperties,

  searchBox: {
    backgroundColor: '#f8fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1rem',
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  } as React.CSSProperties,

  inputRelative: { position: 'relative', flex: 1 } as React.CSSProperties,
  searchInput: { width: '100%', fontSize: '0.95rem' } as React.CSSProperties,

  clearInputBtn: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    cursor: 'pointer',
  } as React.CSSProperties,

  searchActionBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.6rem 1.25rem',
    fontSize: '0.9rem',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  emptyResultsBox: {
    padding: '2rem',
    textAlign: 'center',
    backgroundColor: '#fefce8',
    borderRadius: '12px',
    border: '1px solid #fef08a',
  } as React.CSSProperties,

  emptyIcon: { margin: '0 auto 0.5rem auto' } as React.CSSProperties,
  emptyTitle: { fontWeight: 600, color: '#854d0e', margin: 0 } as React.CSSProperties,
  emptySubtitle: { fontSize: '0.8rem', color: '#a16207', marginTop: '0.25rem' } as React.CSSProperties,

  resultsCol: { display: 'flex', flexDirection: 'column', gap: '1rem' } as React.CSSProperties,

  linkedBanner: {
    padding: '0.75rem 1rem',
    backgroundColor: '#f0fdf4',
    borderRadius: '10px',
    border: '1px solid #bbf7d0',
    display: 'flex',
    alignItems: 'center',
    gap: '0.6rem',
    color: '#166534',
    fontSize: '0.875rem',
    fontWeight: 600,
  } as React.CSSProperties,

  canLinkBanner: {
    padding: '0.75rem 1rem',
    backgroundColor: '#eff6ff',
    borderRadius: '10px',
    border: '1px solid #bfdbfe',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '0.6rem',
  } as React.CSSProperties,

  canLinkBannerLeft: { display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#1e40af', fontSize: '0.875rem', fontWeight: 600 } as React.CSSProperties,

  linkNowBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.45rem 1rem',
    fontSize: '0.85rem',
  } as React.CSSProperties,

  missingMatchBanner: {
    padding: '0.75rem 1rem',
    backgroundColor: '#fffbeb',
    borderRadius: '10px',
    border: '1px solid #fde68a',
    color: '#b45309',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  comparisonGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    gap: '1rem',
    alignItems: 'center',
  } as React.CSSProperties,

  entityCard: {
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1.25rem',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  cardHeaderRow: { display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' } as React.CSSProperties,
  cardBadgeContact: { fontSize: '0.8rem', fontWeight: 700, color: '#0284c7', textTransform: 'uppercase' } as React.CSSProperties,
  cardBadgeOrg: { fontSize: '0.8rem', fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase' } as React.CSSProperties,

  entityName: { fontSize: '1.05rem', fontWeight: 700, color: '#0f172a', margin: '0 0 0.25rem 0' } as React.CSSProperties,
  entityCodePill: { display: 'inline-block', backgroundColor: '#f1f5f9', color: '#475569', fontSize: '0.75rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: '4px', marginBottom: '0.5rem' } as React.CSSProperties,
  orgCodePill: { display: 'inline-block', backgroundColor: '#f5f3ff', color: '#6d28d9', fontSize: '0.75rem', fontWeight: 600, padding: '0.15rem 0.45rem', borderRadius: '4px', marginBottom: '0.5rem' } as React.CSSProperties,

  detailsList: { fontSize: '0.85rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '0.25rem' } as React.CSSProperties,
  statusSubRow: { marginTop: '0.25rem', paddingTop: '0.35rem', borderTop: '1px dashed #e2e8f0', fontSize: '0.8rem', color: '#64748b' } as React.CSSProperties,

  emptyCardText: { color: '#94a3b8', fontSize: '0.85rem', fontStyle: 'italic', padding: '1rem 0' } as React.CSSProperties,

  middleIconWrap: (isLinked: boolean): React.CSSProperties => ({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    color: isLinked ? '#16a34a' : '#94a3b8',
  }),

  middleIconCircle: (isLinked: boolean): React.CSSProperties => ({
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: isLinked ? '#dcfce7' : '#f1f5f9',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  }),

  scanBar: {
    padding: '1.25rem',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
  } as React.CSSProperties,

  scanLeft: { display: 'flex', alignItems: 'center', gap: '0.75rem' } as React.CSSProperties,
  scanIconBox: {
    width: '38px',
    height: '38px',
    borderRadius: '8px',
    backgroundColor: '#fef3c7',
    color: '#d97706',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  scanTitle: { fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', margin: 0 } as React.CSSProperties,
  scanSubtitle: { fontSize: '0.8rem', color: '#64748b', margin: '0.15rem 0 0 0' } as React.CSSProperties,

  scanRefreshBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.5rem 1rem',
    fontSize: '0.85rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
  } as React.CSSProperties,

  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '0.75rem',
  } as React.CSSProperties,

  statCardNormal: { padding: '0.85rem 1rem', backgroundColor: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' } as React.CSSProperties,
  statCardReady: { padding: '0.85rem 1rem', backgroundColor: '#ecfdf5', borderRadius: '10px', border: '1px solid #a7f3d0' } as React.CSSProperties,
  statCardLinked: { padding: '0.85rem 1rem', backgroundColor: '#f1f5f9', borderRadius: '10px', border: '1px solid #cbd5e1' } as React.CSSProperties,

  statLabelDim: { fontSize: '0.75rem', color: '#64748b', fontWeight: 600 } as React.CSSProperties,
  statValueDark: { fontSize: '1.25rem', fontWeight: 700, color: '#0f172a', marginTop: '0.2rem' } as React.CSSProperties,
  statLabelReady: { fontSize: '0.75rem', color: '#065f46', fontWeight: 600 } as React.CSSProperties,
  statValueReady: { fontSize: '1.25rem', fontWeight: 700, color: '#059669', marginTop: '0.2rem' } as React.CSSProperties,
  statLabelLinked: { fontSize: '0.75rem', color: '#475569', fontWeight: 600 } as React.CSSProperties,
  statValueLinked: { fontSize: '1.25rem', fontWeight: 700, color: '#334155', marginTop: '0.2rem' } as React.CSSProperties,

  filterActionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
    padding: '0.5rem 0',
  } as React.CSSProperties,

  filterLeftGroup: { display: 'flex', alignItems: 'center', gap: '0.75rem' } as React.CSSProperties,
  filterInput: { width: '260px', fontSize: '0.85rem' } as React.CSSProperties,
  checkboxLabel: { display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: '#475569', cursor: 'pointer' } as React.CSSProperties,

  proceedAllBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1.25rem',
    fontSize: '0.9rem',
    fontWeight: 600,
    backgroundColor: '#0284c7',
  } as React.CSSProperties,

  loadingBox: { padding: '3rem', textAlign: 'center', color: '#64748b' } as React.CSSProperties,
  emptyScanBox: {
    padding: '2.5rem',
    textAlign: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: '12px',
    border: '1px dashed #cbd5e1',
  } as React.CSSProperties,

  tableWrap: {
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    overflow: 'hidden',
    maxHeight: '360px',
    overflowY: 'auto',
  } as React.CSSProperties,

  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' } as React.CSSProperties,
  thead: { backgroundColor: '#f8fafc', position: 'sticky', top: 0, zIndex: 10, borderBottom: '1px solid #e2e8f0' } as React.CSSProperties,
  thLeft: { textAlign: 'left', padding: '0.65rem 1rem', color: '#475569', fontWeight: 600 } as React.CSSProperties,
  thCenter: { textAlign: 'center', padding: '0.65rem 1rem', color: '#475569', fontWeight: 600 } as React.CSSProperties,
  thRight: { textAlign: 'right', padding: '0.65rem 1rem', color: '#475569', fontWeight: 600 } as React.CSSProperties,

  tr: (isEven: boolean): React.CSSProperties => ({
    borderBottom: '1px solid #f1f5f9',
    backgroundColor: isEven ? '#ffffff' : '#fafaf9',
  }),

  td: { padding: '0.65rem 1rem' } as React.CSSProperties,
  tdPhone: { padding: '0.65rem 1rem', color: '#0284c7', fontWeight: 600 } as React.CSSProperties,
  tdCenter: { padding: '0.65rem 1rem', textAlign: 'center' } as React.CSSProperties,
  tdRight: { padding: '0.65rem 1rem', textAlign: 'right' } as React.CSSProperties,

  badgeLinked: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.2rem 0.5rem',
    borderRadius: '999px',
  } as React.CSSProperties,

  badgeReady: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    backgroundColor: '#ecfdf5',
    color: '#059669',
    fontSize: '0.75rem',
    fontWeight: 600,
    padding: '0.2rem 0.5rem',
    borderRadius: '999px',
  } as React.CSSProperties,

  linkPairBtn: {
    padding: '0.35rem 0.75rem',
    fontSize: '0.8rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
  } as React.CSSProperties,

  footer: {
    padding: '1rem 1.5rem',
    borderTop: '1px solid #f1f5f9',
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '0.5rem',
    backgroundColor: '#fafaf9',
  } as React.CSSProperties,

  closeFooterBtn: { padding: '0.5rem 1.25rem' } as React.CSSProperties,
};
