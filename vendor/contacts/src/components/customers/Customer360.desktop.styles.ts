import React from 'react';

export const getStatusColor = (status: string) => {
  switch (status?.toLowerCase()) {
    case 'active':
    case 'won':
    case 'resolved':
    case 'completed':
      return { bg: '#ecfdf5', text: '#059669', border: '#a7f3d0' };
    case 'pending':
    case 'in_progress':
    case 'draft':
    case 'sent':
      return { bg: '#eff6ff', text: '#2563eb', border: '#bfdbfe' };
    case 'inactive':
    case 'cancelled':
    case 'closed':
      return { bg: '#fef2f2', text: '#dc2626', border: '#fca5a5' };
    default:
      return { bg: '#f8fafc', text: '#475569', border: '#cbd5e1' };
  }
};

export const statusBadgeStyle = (status: string): React.CSSProperties => {
  const c = getStatusColor(status);
  return {
    padding: '0.15rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    borderRadius: '9999px',
    backgroundColor: c.bg,
    color: c.text,
    border: `1px solid ${c.border}`,
    display: 'inline-block',
  };
};

export const styles = {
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
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  headerActions: {
    display: 'flex',
    gap: '0.75rem',
    alignItems: 'center',
  },
  backBtn: {
    background: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.5rem',
    cursor: 'pointer',
    color: '#64748b',
    display: 'inline-flex',
  },
  breadcrumb: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginBottom: '0.25rem',
    display: 'flex',
    gap: '0.35rem',
  },
  breadcrumbCurrent: {
    color: '#0f172a',
    fontWeight: 700,
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  workspaceTitle: {
    fontSize: '1.5rem',
    fontWeight: 900,
    color: '#0f172a',
    margin: 0,
    letterSpacing: '-0.025em',
  },
  editBtn: {
    backgroundColor: '#4f46e5',
    borderColor: '#4f46e5',
    color: '#ffffff',
    borderRadius: '8px',
    padding: '0.5rem 1rem',
    fontWeight: 700,
    fontSize: '0.85rem',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    transition: 'all 0.2s',
    border: '1px solid #4f46e5',
  },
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
  },
  tabsContainer: {
    display: 'flex',
    gap: '1.5rem',
    borderBottom: '1px solid #e2e8f0',
    overflowX: 'auto',
  },
  tabBtn: {
    background: 'none',
    border: 'none',
    padding: '0.75rem 0.5rem',
    fontSize: '0.875rem',
    cursor: 'pointer',
    transition: 'all 0.2s',
    whiteSpace: 'nowrap',
  },
  tabWorkspaceBody: {
    minHeight: '400px',
    paddingTop: '1.5rem',
  },
  grid2Col: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1.5rem',
  },
  columnStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  infoCard: {
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderRadius: '12px',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
  },
  cardHeaderTitle: {
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#0f172a',
    marginBottom: '1.25rem',
    borderBottom: '1px solid #f1f5f9',
    paddingBottom: '0.5rem',
  },
  cardHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  cardHeaderTitleNoMargin: {
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: 800,
    color: '#0f172a',
  },
  actionSmallBtn: {
    backgroundColor: '#4f46e5',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    padding: '0.4rem 0.75rem',
    fontSize: '0.85rem',
    fontWeight: 700,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
  },
  cardGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
  },
  gridLabel: {
    fontSize: '0.7rem',
    color: '#64748b',
    fontWeight: 800,
    textTransform: 'uppercase',
    display: 'block',
    marginBottom: '0.15rem',
  },
  gridValue: {
    fontSize: '0.875rem',
    color: '#1f2937',
    fontWeight: 600,
  },
  badge: {
    fontSize: '0.7rem',
    fontWeight: 900,
    padding: '0.25rem 0.6rem',
    borderRadius: '999px',
    display: 'inline-block',
  },
  typeBadge: {
    fontSize: '0.7rem',
    fontWeight: 900,
    padding: '0.25rem 0.6rem',
    borderRadius: '999px',
    display: 'inline-block',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
  },
  primaryPill: {
    padding: '0.15rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: 700,
    borderRadius: '9999px',
    backgroundColor: '#ecfdf5',
    color: '#059669',
    display: 'inline-block',
  },
  secondaryPill: {
    padding: '0.15rem 0.5rem',
    fontSize: '0.75rem',
    fontWeight: 500,
    borderRadius: '9999px',
    backgroundColor: '#f1f5f9',
    color: '#64748b',
    display: 'inline-block',
  },
  notesWrapper: {
    gridColumn: 'span 2',
  },
  activityGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  activityCardBlue: { backgroundColor: '#eff6ff', padding: '1rem', borderRadius: '12px', textAlign: 'center' },
  activityCardPurple: { backgroundColor: '#faf5ff', padding: '1rem', borderRadius: '12px', textAlign: 'center' },
  activityCardAmber: { backgroundColor: '#fef3c7', padding: '1rem', borderRadius: '12px', textAlign: 'center' },
  activityCardEmerald: { backgroundColor: '#ecfdf5', padding: '1rem', borderRadius: '12px', textAlign: 'center' },

  statNumBlue: { fontSize: '1.5rem', fontWeight: 800, color: '#2563eb' },
  statNumPurple: { fontSize: '1.5rem', fontWeight: 800, color: '#7c3aed' },
  statNumAmber: { fontSize: '1.5rem', fontWeight: 800, color: '#d97706' },
  statNumEmerald: { fontSize: '1.5rem', fontWeight: 800, color: '#059669' },
  statLabel: { fontSize: '0.75rem', color: '#64748b', fontWeight: 600, marginTop: '0.25rem' },

  table: { width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem', marginTop: '1rem' },
  trHead: { backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left' },
  th: { padding: '0.75rem 1rem', fontWeight: 700, color: '#475569' },
  trBorder: { borderBottom: '1px solid #f1f5f9' },
  td: { padding: '0.75rem 1rem', color: '#0f172a' },
  tdBold: { padding: '0.75rem 1rem', fontWeight: 600, color: '#1e293b' },
  tdNormal: { padding: '0.75rem 1rem', color: '#0f172a' },
  tdAction: { padding: '0.75rem 1rem' },

  downloadLink: { color: '#2563eb', fontWeight: 600, textDecoration: 'underline' },
  noFileText: { color: '#94a3b8' },
  emptyListText: { color: '#64748b', fontStyle: 'italic', margin: '1rem 0' },
  emptyContainer: { padding: '2rem', textAlign: 'center', color: '#64748b', backgroundColor: '#f8fafc', borderRadius: '8px', marginTop: '1rem' },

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
  },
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
  },
  modalHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitleGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
  },
  modalIconCircle: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTitle: {
    margin: 0,
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  modalCloseBtn: {
    border: 'none',
    background: 'none',
    fontSize: '1.25rem',
    color: '#94a3b8',
    cursor: 'pointer',
  },
  modalDesc: {
    margin: 0,
    fontSize: '0.85rem',
    color: '#64748b',
    lineHeight: 1.4,
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  fieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  },
  fieldLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  },
  passwordInput: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  errorAlert: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#ef4444',
    fontSize: '0.8rem',
    fontWeight: 500,
  },
  successAlert: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #d1fae5',
    color: '#059669',
    fontSize: '0.8rem',
    fontWeight: 500,
  },
  modalFooter: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'flex-end',
    marginTop: '0.5rem',
  },
} satisfies Record<string, React.CSSProperties>;
