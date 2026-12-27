import React from 'react';

export const styles = {
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '420px',
    backgroundColor: '#F0F2F5',
    borderLeft: '1px solid #D1D7DB',
    display: 'flex',
    flexDirection: 'column',
    zIndex: 100,
    boxShadow: '-4px 0 16px rgba(0,0,0,0.08)',
    fontFamily: '"Inter", "Segoe UI", sans-serif'
  },
  header: {
    height: '59px',
    backgroundColor: '#F0F2F5',
    borderBottom: '1px solid #D1D7DB',
    display: 'flex',
    alignItems: 'center',
    padding: '0 1rem',
    boxSizing: 'border-box'
  },
  headerTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.25rem'
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%'
  },
  headerTitle: {
    fontSize: '1rem',
    fontWeight: 600,
    color: '#111B21'
  },
  scrollBody: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
    paddingBottom: '2rem'
  },
  profileSection: {
    backgroundColor: '#ffffff',
    padding: '1.75rem 1.25rem 1.25rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  avatarLarge: {
    width: '130px',
    height: '130px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  groupTitleText: {
    fontSize: '1.3rem',
    fontWeight: 700,
    color: '#111B21',
    margin: '0 0 0.25rem 0',
    textAlign: 'center'
  },
  groupMetaText: {
    fontSize: '0.85rem',
    color: '#667781',
    fontWeight: 500,
    textAlign: 'center'
  },
  createdDateText: {
    fontSize: '0.75rem',
    color: '#8696A0',
    marginTop: '0.25rem'
  },
  sectionCard: {
    backgroundColor: '#ffffff',
    padding: '0.85rem 1.25rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column'
  },
  mediaCard: {
    backgroundColor: '#ffffff',
    padding: '0.95rem 1.25rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease'
  },
  mediaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%'
  },
  mediaLabel: {
    fontSize: '0.92rem',
    fontWeight: 600,
    color: '#111B21'
  },
  mediaRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  mediaCountText: {
    fontSize: '0.85rem',
    color: '#667781',
    fontWeight: 500
  },
  refreshBtn: {
    background: '#F0F2F5',
    border: 'none',
    cursor: 'pointer',
    padding: '6px 8px',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background-color 0.15s ease'
  },
  sectionLabel: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#008069',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.4rem'
  },
  descriptionText: {
    fontSize: '0.9rem',
    color: '#111B21',
    lineHeight: 1.45,
    whiteSpace: 'pre-wrap'
  },
  membersHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '0.5rem'
  },
  membersCountLabel: {
    fontSize: '0.85rem',
    fontWeight: 700,
    color: '#54656F'
  },
  searchToggleBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%'
  },
  searchBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    backgroundColor: '#F0F2F5',
    borderRadius: '9999px',
    padding: '0.45rem 0.9rem',
    margin: '0.4rem 0 0.6rem 0'
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    backgroundColor: 'transparent',
    fontSize: '0.85rem',
    color: '#111B21',
    flex: 1
  },
  addMemberRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
    padding: '0.65rem 0',
    cursor: 'pointer',
    borderBottom: '1px solid #F1F5F9'
  },
  addMemberIconCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#008069',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  addMemberText: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#111B21'
  },
  memberList: {
    display: 'flex',
    flexDirection: 'column'
  },
  memberItem: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.65rem 0',
    cursor: 'pointer',
    borderBottom: '1px solid #F1F5F9',
    transition: 'background-color 0.15s ease'
  },
  memberAvatar: {
    width: '42px',
    height: '42px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: '0.85rem',
    flexShrink: 0
  },
  memberInfo: {
    flex: 1,
    minWidth: 0
  },
  memberNameRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '2px'
  },
  memberName: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#111B21',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  adminBadge: {
    fontSize: '0.68rem',
    fontWeight: 700,
    color: '#008069',
    border: '1px solid #008069',
    borderRadius: '4px',
    padding: '1px 5px',
    marginLeft: '6px',
    flexShrink: 0
  },
  memberRoleSubtitle: {
    fontSize: '0.78rem',
    color: '#667781',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  messageBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: '6px'
  },
  removeBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: '4px'
  },
  staffPickerRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '0.6rem 0.65rem',
    borderRadius: '10px',
    marginBottom: '2px',
    borderBottom: '1px solid #F1F5F9',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease'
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
    padding: '0.75rem 1rem',
    backgroundColor: '#ffffff',
    borderTop: '1px solid #E2E8F0'
  },
  primarySubmitBtn: {
    flex: 1,
    padding: '0.7rem 1rem',
    backgroundColor: '#008069',
    color: '#ffffff',
    border: 'none',
    borderRadius: '8px',
    fontWeight: 650,
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  cancelBtn: {
    padding: '0.7rem 1.25rem',
    backgroundColor: '#F1F5F9',
    color: '#475569',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  confirmModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    width: '380px',
    maxWidth: '90%',
    padding: '1.75rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.75rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
  },
  dangerIconCircle: {
    width: '48px',
    height: '48px',
    borderRadius: '50%',
    backgroundColor: '#FEE2E2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.25rem'
  },
  confirmTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#111B21',
    margin: 0
  },
  confirmDesc: {
    fontSize: '0.875rem',
    color: '#64748B',
    lineHeight: 1.45,
    margin: '0 0 0.5rem 0'
  },
  confirmActionRow: {
    display: 'flex',
    width: '100%',
    gap: '0.75rem'
  },
  confirmDeleteBtn: {
    flex: 1,
    padding: '0.7rem 1rem',
    backgroundColor: '#EA4335',
    border: 'none',
    borderRadius: '8px',
    color: '#ffffff',
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer'
  },
  // Group Settings & Danger Rows
  settingsRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    cursor: 'pointer',
    padding: '0.5rem 0'
  },
  settingsRowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem'
  },
  settingsTitle: {
    fontSize: '0.95rem',
    fontWeight: 650,
    color: '#111B21'
  },
  settingsSubtitle: {
    fontSize: '0.78rem',
    color: '#667781',
    marginTop: '2px'
  },
  dangerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.85rem',
    cursor: 'pointer',
    padding: '0.65rem 0',
    borderBottom: '1px solid #F1F5F9'
  },
  dangerText: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#EA4335'
  },
  settingsModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    width: '420px',
    maxWidth: '92%',
    padding: '1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
  },
  settingToggleItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.75rem 0',
    borderBottom: '1px solid #F1F5F9'
  },
  settingToggleLabel: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: '#111B21'
  },
  settingToggleSublabel: {
    fontSize: '0.78rem',
    color: '#667781',
    marginTop: '2px'
  },
  toggleSwitch: {
    width: '44px',
    height: '24px',
    borderRadius: '12px',
    padding: '2px',
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'background-color 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)',
    border: 'none',
    boxSizing: 'border-box'
  },
  toggleThumb: {
    width: '20px',
    height: '20px',
    borderRadius: '50%',
    backgroundColor: '#ffffff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    transition: 'transform 0.2s cubic-bezier(0.25, 0.1, 0.25, 1)'
  }
} satisfies Record<string, React.CSSProperties>;
