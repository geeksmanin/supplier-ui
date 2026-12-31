import React from 'react';

export const styles = {
  desktopContainer: {
    display: 'flex',
    height: '100%',
    maxHeight: '100%',
    minHeight: 0,
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    backgroundColor: '#F0F2F5',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    overflow: 'hidden',
    position: 'relative',
    boxSizing: 'border-box'
  },
  sidebar: {
    width: '380px',
    minWidth: '320px',
    maxWidth: '420px',
    flexShrink: 0,
    borderRight: '1px solid #E9EDEF',
    backgroundColor: '#FFFFFF',
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    maxHeight: '100%',
    minHeight: 0,
    overflow: 'hidden'
  },
  sidebarHeader: {
    height: '60px',
    backgroundColor: '#F0F2F5',
    padding: '10px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid #E9EDEF'
  },
  sidebarUser: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  userAvatar: {
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  sidebarIcons: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    flexShrink: 0
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    width: '32px',
    height: '32px',
    padding: 0,
    cursor: 'pointer',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'background-color 0.15s ease'
  },
  dropdownMenu: {
    position: 'absolute',
    top: '36px',
    right: 0,
    backgroundColor: '#FFFFFF',
    borderRadius: '8px',
    boxShadow: '0 4px 16px rgba(0, 0, 0, 0.15)',
    zIndex: 9999,
    minWidth: '180px',
    overflow: 'hidden'
  },
  dropdownItem: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    background: 'none',
    border: 'none',
    cursor: 'pointer'
  },
  searchRow: {
    padding: '8px 12px',
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #F0F2F5'
  },
  searchPill: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    backgroundColor: '#F0F2F5',
    borderRadius: '8px',
    padding: '6px 12px'
  },
  searchInput: {
    flex: 1,
    border: 'none',
    backgroundColor: 'transparent',
    outline: 'none',
    fontSize: '0.9rem',
    color: '#111B21'
  },
  clearSearchBtn: {
    background: 'none',
    border: 'none',
    padding: '2px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#667781',
    flexShrink: 0
  },
  pillsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    overflowX: 'auto',
    overflowY: 'hidden',
    flexWrap: 'nowrap' as const,
    scrollbarWidth: 'none' as const,
    msOverflowStyle: 'none' as const,
    WebkitOverflowScrolling: 'touch' as any,
    borderBottom: '1px solid #F0F2F5'
  },
  activePill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    backgroundColor: '#D9FDD3',
    color: '#008069',
    borderRadius: '14px',
    border: 'none',
    padding: '3px 9px',
    fontSize: '0.74rem',
    fontWeight: 700,
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  inactivePill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    backgroundColor: '#F0F2F5',
    color: '#54656F',
    borderRadius: '14px',
    border: 'none',
    padding: '3px 9px',
    fontSize: '0.74rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  channelList: {
    flex: 1,
    overflowY: 'auto'
  },
  backToTopBtn: {
    position: 'absolute',
    bottom: '16px',
    right: '16px',
    width: '38px',
    height: '38px',
    borderRadius: '50%',
    backgroundColor: '#FFFFFF',
    border: '1px solid #E2E8F0',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.12)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 20,
    transition: 'all 0.15s ease'
  },
  channelRow: {
    display: 'flex',
    alignItems: 'center',
    padding: '7px 12px',
    cursor: 'pointer',
    borderBottom: '1px solid #F0F2F5',
    transition: 'background-color 0.1s ease',
    minHeight: '48px',
    boxSizing: 'border-box'
  },
  channelAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginRight: '10px'
  },
  channelDetails: {
    flex: 1,
    minWidth: 0,
    lineHeight: '1.25'
  },
  channelTopLine: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '2px'
  },
  channelTitle: {
    fontSize: '0.84rem',
    fontWeight: 650,
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis'
  },
  channelTime: {
    fontSize: '0.68rem',
    fontWeight: 500,
    color: '#64748B'
  },
  channelBottomLine: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  snippetContainer: {
    display: 'flex',
    alignItems: 'center',
    minWidth: 0,
    flex: 1
  },
  snippetText: {
    fontSize: '0.76rem',
    color: '#64748B',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    paddingRight: '6px'
  },
  unreadBadge: {
    backgroundColor: '#25D366',
    color: '#FFFFFF',
    fontSize: '0.68rem',
    fontWeight: 750,
    minWidth: '18px',
    height: '18px',
    padding: '0 5px',
    borderRadius: '9px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    boxSizing: 'border-box'
  },
  detailPane: {
    flex: 1,
    height: '100%',
    maxHeight: '100%',
    minHeight: 0,
    width: '100%',
    maxWidth: '100%',
    minWidth: 0,
    backgroundColor: '#F0F2F5',
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden'
  },
  welcomeSplash: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    backgroundColor: '#F0F2F5',
    textAlign: 'center',
    position: 'relative',
    padding: '2rem'
  },
  splashCard: {
    maxWidth: '460px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center'
  },
  splashIconCircle: {
    width: '84px',
    height: '84px',
    borderRadius: '50%',
    backgroundColor: '#DCFCE7',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '1.5rem'
  },
  splashTitle: {
    fontSize: '1.75rem',
    fontWeight: 800,
    color: '#111B21',
    margin: '0 0 0.75rem 0'
  },
  splashDesc: {
    fontSize: '0.925rem',
    color: '#667781',
    lineHeight: 1.5,
    margin: '0 0 2rem 0'
  },
  encryptionBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.78rem',
    color: '#8696A0'
  },
  splashFooterBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '6px',
    backgroundColor: '#008069'
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '48px 24px',
    textAlign: 'center'
  },
  userAvatarWrapper: {
    cursor: 'pointer',
    position: 'relative'
  },
  userAvatarText: {
    fontSize: '0.82rem',
    fontWeight: 800,
    color: '#008069'
  },
  statusDot: {
    position: 'absolute',
    bottom: '-1px',
    right: '-1px',
    width: '9px',
    height: '9px',
    borderRadius: '50%',
    backgroundColor: '#25D366',
    border: '2px solid #FFFFFF'
  },
  userInfoCol: {
    display: 'flex',
    flexDirection: 'column',
    minWidth: 0,
    justifyContent: 'center'
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px'
  },
  brandTitle: {
    fontSize: '0.90rem',
    fontWeight: 700,
    color: '#111B21',
    whiteSpace: 'nowrap'
  },
  versionBadge: {
    fontSize: '0.62rem',
    fontWeight: 600,
    color: '#008069',
    background: '#E6F4EA',
    padding: '1px 5px',
    borderRadius: '8px',
    border: '1px solid #C6E7D2',
    letterSpacing: '0.2px',
    cursor: 'pointer',
    whiteSpace: 'nowrap'
  },
  tenantCodeText: {
    fontSize: '0.70rem',
    color: '#667781',
    fontWeight: 500
  },
  menuAnchor: {
    position: 'relative'
  },
  menuHeader: {
    padding: '10px 14px',
    borderBottom: '1px solid #F0F2F5',
    fontSize: '0.82rem',
    color: '#111B21',
    fontWeight: 600,
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  menuSubText: {
    fontSize: '0.70rem',
    color: '#64748B',
    fontWeight: 500
  },
  menuEmailText: {
    wordBreak: 'break-all'
  },
  menuTenantBanner: {
    padding: '6px 14px',
    borderBottom: '1px solid #F0F2F5',
    fontSize: '0.72rem',
    color: '#64748B',
    textAlign: 'center',
    background: '#F8FAFC',
    fontWeight: 600
  },
  menuItemText: {
    fontWeight: 600,
    color: '#111B21'
  },
  menuDivider: {
    height: '1px',
    backgroundColor: '#F0F2F5',
    margin: '4px 0'
  },
  menuLogoutText: {
    color: '#EA4335',
    fontWeight: 700
  },
  chatListContainer: {
    flex: 1,
    position: 'relative',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column'
  },
  emptyListIcon: {
    marginBottom: '10px'
  },
  emptyListTitle: {
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#111B21',
    marginBottom: '4px'
  },
  emptyListDesc: {
    fontSize: '0.8rem',
    color: '#667781'
  },
  loadingRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '14px',
    gap: '8px',
    color: '#667781',
    fontSize: '0.82rem',
    borderTop: '1px solid #F0F2F5'
  },
  loadingSpinner: {
    width: '16px',
    height: '16px',
    border: '2px solid #25D366',
    borderTopColor: 'transparent',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite'
  }
} satisfies Record<string, React.CSSProperties>;
