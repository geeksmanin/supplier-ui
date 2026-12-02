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
  headerTitle: {
    fontSize: '1.15rem',
    fontWeight: 700,
    color: '#ffffff'
  },
  scrollBody: {
    flex: 1,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.65rem',
    paddingBottom: '2.5rem'
  },
  profileCard: {
    backgroundColor: '#ffffff',
    padding: '1.5rem 1rem 1rem 1rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  avatarLarge: {
    width: '110px',
    height: '110px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.75rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  avatarFallbackText: {
    fontSize: '2.5rem',
    fontWeight: 700,
    color: '#334155'
  },
  editTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    width: '100%',
    maxWidth: '280px',
    margin: '0.5rem auto'
  },
  editTitleInput: {
    flex: 1,
    padding: '6px 10px',
    borderRadius: '6px',
    border: '1.5px solid #008069',
    fontSize: '1rem',
    fontWeight: 600,
    outline: 'none',
    color: '#111B21'
  },
  editSaveIconBtn: {
    padding: '6px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#008069',
    color: '#FFFFFF',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  editCancelIconBtn: {
    padding: '6px',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#F8FAFC',
    color: '#64748B',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  titleDisplayRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    marginBottom: '0.25rem',
    maxWidth: '100%'
  },
  groupTitleText: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: '#111B21',
    margin: 0,
    textAlign: 'center'
  },
  editPencilBtn: {
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    padding: '4px',
    color: '#54656F',
    display: 'flex',
    alignItems: 'center',
    flexShrink: 0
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
    marginTop: '0.25rem',
    textAlign: 'center'
  },
  card: {
    backgroundColor: '#ffffff',
    padding: '0.85rem 1rem',
    boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex',
    flexDirection: 'column'
  },
  cardHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '4px'
  },
  cardLabel: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#008069',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '0.4rem'
  },
  editDescContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '4px'
  },
  editDescTextarea: {
    width: '100%',
    boxSizing: 'border-box',
    padding: '8px 10px',
    borderRadius: '6px',
    border: '1.5px solid #008069',
    fontSize: '0.85rem',
    outline: 'none',
    color: '#111B21',
    resize: 'vertical',
    fontFamily: 'inherit'
  },
  editDescActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px'
  },
  editDescCancelBtn: {
    padding: '4px 10px',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    backgroundColor: '#F8FAFC',
    fontSize: '0.75rem',
    color: '#64748B',
    cursor: 'pointer'
  },
  editDescSaveBtn: {
    padding: '4px 12px',
    borderRadius: '6px',
    border: 'none',
    backgroundColor: '#008069',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#FFFFFF',
    cursor: 'pointer'
  },
  descriptionText: {
    fontSize: '0.9rem',
    color: '#111B21',
    lineHeight: 1.45,
    whiteSpace: 'pre-wrap'
  },
  mediaRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%'
  },
  mediaLabelText: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: '#111B21'
  },
  mediaCountText: {
    fontSize: '0.85rem',
    color: '#667781'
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
    borderRadius: '8px',
    padding: '0.4rem 0.75rem',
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
    borderBottom: '1px solid #F1F5F9'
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
  memberAvatarInitials: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#334155'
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
    fontSize: '0.9rem',
    fontWeight: 650,
    color: '#111B21',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  adminBadge: {
    fontSize: '0.65rem',
    fontWeight: 700,
    color: '#008069',
    border: '1px solid #008069',
    borderRadius: '4px',
    padding: '1px 4px',
    marginLeft: '6px',
    flexShrink: 0
  },
  memberRoleSubtitle: {
    fontSize: '0.75rem',
    color: '#667781',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  removeIconBtn: {
    background: 'none',
    border: 'none',
    padding: '6px',
    cursor: 'pointer',
    borderRadius: '6px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: '4px',
    flexShrink: 0
  },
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
    gap: '0.75rem'
  },
  settingsTitle: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#111B21'
  },
  settingsSubtitle: {
    fontSize: '0.75rem',
    color: '#667781',
    marginTop: '2px'
  },
  dangerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    cursor: 'pointer',
    padding: '0.65rem 0',
    borderBottom: '1px solid #F1F5F9'
  },
  dangerText: {
    fontSize: '0.925rem',
    fontWeight: 650,
    color: '#EA4335'
  }
} satisfies Record<string, React.CSSProperties>;
