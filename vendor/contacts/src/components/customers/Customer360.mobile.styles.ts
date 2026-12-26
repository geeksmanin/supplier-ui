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

export const mobileStatusBadge = (status: string): React.CSSProperties => {
  const c = getStatusColor(status);
  return {
    padding: '0.15rem 0.5rem',
    fontSize: '0.65rem',
    fontWeight: 700,
    borderRadius: '9999px',
    backgroundColor: c.bg,
    color: c.text,
    border: `1px solid ${c.border}`,
    whiteSpace: 'nowrap',
    display: 'inline-block',
  };
};

export const sectionHeaderStyle = (isOpen: boolean): React.CSSProperties => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  width: '100%',
  padding: '1.25rem 1rem',
  backgroundColor: '#ffffff',
  border: '1px solid #e2e8f0',
  borderRadius: isOpen ? '12px 12px 0 0' : '12px',
  fontWeight: 700,
  fontSize: '1rem',
  color: '#1f2937',
  cursor: 'pointer',
  textAlign: 'left',
  outline: 'none',
  boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
  transition: 'all 0.15s ease',
});

export const styles = {
  container: {
    padding: '1rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    backgroundColor: '#f8fafc',
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  headerCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem',
    boxShadow: '0 2px 4px rgba(0,0,0,0.02)',
  },
  avatarRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    marginBottom: '1rem',
  },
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
  },
  avatarImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  title: {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0f172a',
  },
  badgeRow: {
    display: 'flex',
    gap: '0.35rem',
    marginTop: '0.25rem',
  },
  typeBadge: {
    padding: '0.15rem 0.5rem',
    fontSize: '0.65rem',
    fontWeight: 700,
    borderRadius: '9999px',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    border: '1px solid #e2e8f0',
  },
  infoList: {
    fontSize: '0.8rem',
    color: '#64748b',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    borderTop: '1px solid #f1f5f9',
    paddingTop: '0.75rem',
  },
  credBtn: {
    width: '100%',
    marginTop: '0.75rem',
    padding: '0.5rem',
    fontSize: '0.85rem',
  },
  headerBtnRow: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.75rem',
  },
  headerHalfBtn: {
    flex: 1,
    padding: '0.5rem',
    fontSize: '0.85rem',
  },
  sectionsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  sectionBody: {
    padding: '1rem',
    backgroundColor: '#ffffff',
    border: '1px solid #e2e8f0',
    borderTop: 'none',
    borderRadius: '0 0 12px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  },
  sectionSubTitle: {
    margin: '0 0 0.5rem 0',
    color: '#475569',
    fontSize: '0.85rem',
  },
  sectionSubTitleBold: {
    margin: '0 0 0.75rem 0',
    color: '#475569',
    fontSize: '0.85rem',
    fontWeight: 700,
  },
  creditBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
    backgroundColor: '#f8fafc',
    padding: '0.75rem',
    borderRadius: '8px',
    fontSize: '0.85rem',
  },
  emptyText: {
    color: '#94a3b8',
    fontSize: '0.8rem',
    fontStyle: 'italic',
    margin: 0,
  },
  cardStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  cardStackDense: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  personCard: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
  },
  personName: {
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#334155',
  },
  personDetails: {
    fontSize: '0.8rem',
    color: '#64748b',
    marginTop: '0.25rem',
  },
  personLoginBtn: {
    marginTop: '0.5rem',
    padding: '0.25rem 0.5rem',
    backgroundColor: '#f1f5f9',
    border: '1px solid #cbd5e1',
    borderRadius: '4px',
    fontSize: '0.7rem',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.2rem',
  },
  addressCard: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
    fontSize: '0.8rem',
    color: '#64748b',
    lineHeight: 1.4,
  },
  orderRow: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderNum: {
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#334155',
  },
  orderDate: {
    fontSize: '0.75rem',
    color: '#64748b',
    marginTop: '0.15rem',
  },
  orderTotal: {
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#0f172a',
  },
  ticketHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  ticketBtn: {
    padding: '0.35rem 0.65rem',
    fontSize: '0.75rem',
  },
  ticketCounterGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  counterOpen: { backgroundColor: '#fef3c7', padding: '0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #fde68a' },
  counterProgress: { backgroundColor: '#eff6ff', padding: '0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #bfdbfe' },
  counterResolved: { backgroundColor: '#dcfce7', padding: '0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #bbf7d0' },
  counterClosed: { backgroundColor: '#f1f5f9', padding: '0.5rem', borderRadius: '8px', textAlign: 'center', border: '1px solid #e2e8f0' },

  ticketItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '0.75rem',
    gap: '0.5rem',
  },
  ticketTitle: {
    fontWeight: 700,
    color: '#334155',
    fontSize: '0.85rem',
  },
  ticketDesc: {
    color: '#64748b',
    fontSize: '0.75rem',
    marginTop: '0.25rem',
    lineHeight: 1.4,
  },
  dataPairRow: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '0.8rem',
  },
  logCard: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
    fontSize: '0.8rem',
  },
  logHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.25rem',
  },
  logBody: {
    color: '#475569',
    lineHeight: 1.4,
  },
  modalOverlay: {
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
    padding: '1rem',
  },
  modalBox: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    width: '100%',
    maxWidth: '380px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxSizing: 'border-box',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalTitle: {
    margin: 0,
    fontSize: '1.1rem',
    fontWeight: 800,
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
    fontSize: '0.8rem',
    color: '#64748b',
    lineHeight: 1.4,
  },
  formCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  fieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.3rem',
  },
  fieldLabel: {
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#475569',
  },
  passwordInput: {
    padding: '0.45rem 0.6rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.85rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  },
  errorAlert: {
    padding: '0.6rem',
    borderRadius: '6px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#ef4444',
    fontSize: '0.75rem',
    fontWeight: 500,
  },
  successAlert: {
    padding: '0.6rem',
    borderRadius: '6px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #d1fae5',
    color: '#059669',
    fontSize: '0.75rem',
    fontWeight: 500,
  },
  modalFooter: {
    display: 'flex',
    gap: '0.5rem',
    justifyContent: 'flex-end',
    marginTop: '0.25rem',
  },
} satisfies Record<string, React.CSSProperties>;
