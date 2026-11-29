import React from 'react';

export const customerDesktopStyles = {
  workspaceHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'sticky',
    top: '0',
    backgroundColor: '#ffffff',
    padding: '0.75rem 0',
    zIndex: 10,
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,

  backBtn: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    color: '#64748b',
    display: 'inline-flex',
  } as React.CSSProperties,

  breadcrumb: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginBottom: '0.25rem',
    display: 'flex',
    gap: '0.35rem',
  } as React.CSSProperties,

  workspaceTitle: {
    fontSize: '1.5rem',
    fontWeight: 900,
    color: '#0f172a',
    margin: 0,
    letterSpacing: '-0.025em',
  } as React.CSSProperties,

  secondaryBtn: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    color: '#475569',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    transition: 'all 0.2s',
  } as React.CSSProperties,

  tabsContainer: {
    display: 'flex',
    gap: '1.5rem',
    borderBottom: '1px solid #e2e8f0',
    overflowX: 'auto',
  } as React.CSSProperties,

  tabBtn: {
    background: 'none',
    border: 'none',
    padding: '0.75rem 0.5rem',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  tabWorkspaceBody: {
    minHeight: '400px',
    paddingTop: '1.5rem',
  } as React.CSSProperties,

  grid2Col: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1.5rem',
  } as React.CSSProperties,

  infoCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  } as React.CSSProperties,

  cardHeaderTitle: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#0f172a',
    marginBottom: '1.25rem',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '0.5rem',
  } as React.CSSProperties,

  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
  } as React.CSSProperties,

  gridLabel: {
    fontSize: '0.7rem',
    color: '#64748b',
    fontWeight: 800,
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '0.15rem',
  } as React.CSSProperties,

  gridValue: {
    fontSize: '0.875rem',
    color: '#1f2937',
    fontWeight: 600,
  } as React.CSSProperties,

  badge: {
    fontSize: '0.7rem',
    fontWeight: 900,
    padding: '0.25rem 0.6rem',
    borderRadius: '999px',
    display: 'inline-block',
  } as React.CSSProperties,

  activityGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  } as React.CSSProperties,

  activityCardBlue: { backgroundColor: '#eff6ff', padding: '1rem', borderRadius: '12px', textAlign: 'center' } as React.CSSProperties,
  activityCardPurple: { backgroundColor: '#faf5ff', padding: '1rem', borderRadius: '12px', textAlign: 'center' } as React.CSSProperties,
  activityCardAmber: { backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '12px', textAlign: 'center' } as React.CSSProperties,
  activityCardEmerald: { backgroundColor: '#ecfdf5', padding: '1rem', borderRadius: '12px', textAlign: 'center' } as React.CSSProperties,

  statNumBlue: { fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' } as React.CSSProperties,
  statNumPurple: { fontSize: '1.5rem', fontWeight: 800, color: '#7c3aed' } as React.CSSProperties,
  statNumAmber: { fontSize: '1.5rem', fontWeight: 800, color: '#d97706' } as React.CSSProperties,
  statNumEmerald: { fontSize: '1.5rem', fontWeight: 800, color: '#059669' } as React.CSSProperties,
  statLabel: { fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginTop: '0.25rem' } as React.CSSProperties,

  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginTop: '1rem' } as React.CSSProperties,
  th: { padding: '0.75rem 1rem', fontWeight: 700, color: '#475569', textAlign: 'left' } as React.CSSProperties,
  td: { padding: '0.75rem 1rem' } as React.CSSProperties,
  tdBold: { padding: '0.75rem 1rem', fontWeight: 600, color: '#1e293b' } as React.CSSProperties,
  trHead: { backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' } as React.CSSProperties,
  trBorder: { borderBottom: '1px solid #f1f5f9' } as React.CSSProperties,

  downloadLink: { color: '#2563eb', fontWeight: 600, textDecoration: 'underline' } as React.CSSProperties,
  noFileText: { color: '#94a3b8' } as React.CSSProperties,
  emptyListText: { color: '#64748b', fontStyle: 'italic', margin: '1rem 0' } as React.CSSProperties,

  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1rem',
  } as React.CSSProperties,

  modalBox: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '1.75rem',
    width: '100%',
    maxWidth: '440px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  modalHeaderRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } as React.CSSProperties,
  modalIconCircle: { width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#eff6ff', color: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center' } as React.CSSProperties,
  modalTitle: { margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' } as React.CSSProperties,
  modalCloseBtn: { background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', fontSize: '1.2rem', padding: '4px' } as React.CSSProperties,
  modalDesc: { margin: 0, fontSize: '0.85rem', color: '#64748b', lineHeight: 1.4 } as React.CSSProperties,

  formCol: { display: 'flex', flexDirection: 'column', gap: '1rem' } as React.CSSProperties,
  fieldCol: { display: 'flex', flexDirection: 'column', gap: '0.35rem' } as React.CSSProperties,
  fieldLabel: { fontSize: '0.8rem', fontWeight: 600, color: '#475569' } as React.CSSProperties,

  passwordInput: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  errorAlert: { padding: '0.75rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fee2e2', color: '#ef4444', fontSize: '0.8rem', fontWeight: 500 } as React.CSSProperties,
  successAlert: { padding: '0.75rem', borderRadius: '8px', backgroundColor: '#ecfdf5', border: '1px solid #d1fae5', color: '#059669', fontSize: '0.8rem', fontWeight: 500 } as React.CSSProperties,
  modalFooter: { display: 'flex', gap: '0.75rem', justifyContent: 'flex-end', marginTop: '0.5rem' } as React.CSSProperties,
};

export const customerMobileStyles = {
  container: {
    padding: '1rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  } as React.CSSProperties,

  avatarRow: { display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' } as React.CSSProperties,
  avatarCircle: {
    width: '56px',
    height: '56px',
    borderRadius: '50%',
    overflow: 'hidden',
    backgroundColor: '#eff6ff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    border: '2px solid #bfdbfe',
  } as React.CSSProperties,
  avatarImg: { width: '100%', height: '100%', objectFit: 'cover' } as React.CSSProperties,

  title: { margin: 0, fontSize: '1.25rem', fontWeight: 800, color: '#0f172a' } as React.CSSProperties,
  badgeRow: { display: 'flex', gap: '0.35rem', marginTop: '0.25rem' } as React.CSSProperties,

  infoList: {
    fontSize: '0.8rem',
    color: '#64748b',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    borderTop: '1px solid #f1f5f9',
    paddingTop: '0.75rem',
  } as React.CSSProperties,

  credBtn: { width: '100%', marginTop: '0.75rem', padding: '0.5rem', fontSize: '0.85rem' } as React.CSSProperties,

  sectionContainer: { display: 'flex', flexDirection: 'column', gap: '0.75rem' } as React.CSSProperties,
  sectionWrapper: { borderRadius: '12px', overflow: 'hidden' } as React.CSSProperties,

  sectionBody: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderTop: 'none',
    borderRadius: '0 0 12px 12px',
    padding: '1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  } as React.CSSProperties,

  subCard: {
    backgroundColor: '#f8fafc',
    border: '1px solid #f1f5f9',
    borderRadius: '10px',
    padding: '0.85rem',
    fontSize: '0.85rem',
  } as React.CSSProperties,

  subCardTitle: { fontWeight: 700, color: '#1f2937', marginBottom: '0.35rem' } as React.CSSProperties,
  subCardDetails: { fontSize: '0.75rem', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '0.25rem' } as React.CSSProperties,

  emptyCard: { textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', padding: '1rem 0' } as React.CSSProperties,

  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 1000,
  } as React.CSSProperties,

  modalSheet: {
    backgroundColor: '#ffffff',
    borderRadius: '20px 20px 0 0',
    padding: '1.5rem',
    width: '100%',
    maxHeight: '85vh',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,
};
