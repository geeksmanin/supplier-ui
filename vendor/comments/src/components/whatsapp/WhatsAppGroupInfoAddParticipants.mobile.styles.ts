import React from 'react';

export const styles = {
  container: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#F0F2F5',
    zIndex: 1000,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    fontFamily: '"Inter", "Segoe UI", sans-serif'
  },
  header: {
    backgroundColor: '#008069',
    color: '#ffffff',
    padding: 'calc(0.5rem + env(safe-area-inset-top, 0px)) 0.75rem 0.5rem 0.75rem',
    minHeight: 'calc(56px + env(safe-area-inset-top, 0px))',
    boxSizing: 'border-box',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    zIndex: 20,
    flexShrink: 0
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem'
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#ffffff',
    borderRadius: '50%'
  },
  headerTitleCol: {
    display: 'flex',
    flexDirection: 'column'
  },
  headerTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#ffffff'
  },
  headerSubtitle: {
    fontSize: '0.75rem',
    color: '#DCFCE7'
  },
  searchWrapper: {
    padding: '0.5rem 1rem',
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #E2E8F0'
  },
  searchRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#F0F2F5',
    borderRadius: '9999px',
    padding: '0.45rem 0.9rem',
    flex: 1,
    margin: 0
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.85rem',
    color: '#111B21',
    flex: 1
  },
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  refreshBtn: {
    background: '#F0F2F5',
    border: 'none',
    cursor: 'pointer',
    padding: '6px 8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  selectedChipsTray: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    overflowX: 'auto',
    padding: '0.5rem 1rem',
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0',
    whiteSpace: 'nowrap'
  },
  selectedChip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    padding: '3px 8px 3px 4px',
    backgroundColor: '#E0F2FE',
    borderRadius: '16px',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#0369A1',
    cursor: 'pointer'
  },
  chipAvatar: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#0284C7',
    color: '#ffffff',
    fontSize: '0.65rem',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  chipName: {
    maxWidth: '80px',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  selectionToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '6px 16px',
    backgroundColor: '#F8FAFC',
    borderBottom: '1px solid #E2E8F0',
    fontSize: '12px',
    color: '#64748B'
  },
  selectAllBtn: {
    background: 'transparent',
    border: 'none',
    color: '#008069',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '2px 4px'
  },
  selectAllBox: {
    width: '16px',
    height: '16px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  listBody: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    padding: '0.5rem 1rem',
    backgroundColor: '#ffffff'
  },
  emptyState: {
    textAlign: 'center',
    padding: '3rem 1rem',
    color: '#64748B'
  },
  staffPickerItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.7rem 0.65rem',
    borderRadius: '10px',
    marginBottom: '2px',
    borderBottom: '1px solid #F1F5F9',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease'
  },
  memberAvatar: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '0.75rem',
    flexShrink: 0
  },
  avatarInitials: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#0369A1'
  },
  memberInfo: {
    flex: 1,
    minWidth: 0
  },
  memberName: {
    fontSize: '0.9rem',
    fontWeight: 650,
    color: '#111B21',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  memberRoleSubtitle: {
    fontSize: '0.75rem',
    color: '#667781',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  checkboxCircle: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    border: '2px solid #CBD5E1',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease'
  },
  footerActionContainer: {
    display: 'flex',
    gap: '0.75rem',
    padding: '0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px)) 1rem',
    backgroundColor: '#ffffff',
    borderTop: '1px solid #E2E8F0',
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
  },
  primarySubmitBtn: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '0.7rem 1rem',
    backgroundColor: '#008069',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 650,
    fontSize: '0.9rem',
    cursor: 'pointer'
  }
} satisfies Record<string, React.CSSProperties>;
