import React from 'react';

const sharedOrderInfoStyles: Record<string, React.CSSProperties> = {
  scrollBody: { flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.65rem', paddingBottom: '2rem' },
  orderCodeText: { fontSize: '1.35rem', fontWeight: 800, color: '#111B21', margin: '0 0 0.2rem 0', textAlign: 'center' },
  customerNameText: { fontSize: '0.95rem', color: '#54656F', fontWeight: 600, textAlign: 'center', marginBottom: '0.6rem' },
  statusPill: { fontSize: '0.78rem', fontWeight: 700, padding: '3px 12px', borderRadius: '12px', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '0.5rem' },
  amountText: { fontSize: '1.3rem', fontWeight: 800, color: '#008069', marginTop: '0.2rem' },
  metaRow: { display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.6rem' },
  metaItem: { display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.78rem', color: '#667781' },
  sectionHeaderRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' },
  sectionTitle: { fontSize: '0.825rem', fontWeight: 700, color: '#008069', textTransform: 'uppercase', letterSpacing: '0.04em' },
  progressPercentText: { fontSize: '0.8rem', fontWeight: 700, color: '#16A34A' },
  progressBarTrack: { height: '6px', backgroundColor: '#E2E8F0', borderRadius: '4px', overflow: 'hidden', marginBottom: '0.85rem' },
  progressBarFill: { height: '100%', transition: 'width 0.3s ease' },
  emptyItemsText: { fontSize: '0.85rem', color: '#94A3B8', padding: '0.5rem 0' },
  itemList: { display: 'flex', flexDirection: 'column' },
  itemRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.7rem 0', borderBottom: '1px solid #F1F5F9' },
  itemInfo: { flex: 1, minWidth: 0, paddingRight: '0.75rem' },
  itemTopLine: { display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' },
  productName: { fontSize: '0.9rem', fontWeight: 650, color: '#111B21' },
  itemSkuLine: { fontSize: '0.75rem', color: '#667781' },
  stepperContainer: { display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: '#F1F5F9', borderRadius: '6px', padding: '2px 4px' },
  stepBtn: { background: '#ffffff', border: '1px solid #E2E8F0', borderRadius: '4px', width: '24px', height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  qtyDisplay: { fontSize: '0.8rem', fontWeight: 700, color: '#111B21', minWidth: '32px', textAlign: 'center' },
  actionButtonsRow: { display: 'flex', alignItems: 'center', gap: '0.75rem', marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid #F1F5F9' },
  attachPhotoBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.65rem 0.75rem', backgroundColor: '#F0FDF4', border: '1px solid #DCFCE7', borderRadius: '8px', color: '#008069', fontSize: '0.85rem', fontWeight: 600, cursor: 'pointer' },
  markPackedBtn: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', padding: '0.65rem 0.75rem', border: 'none', borderRadius: '8px', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' },
  memberList: { display: 'flex', flexDirection: 'column' },
  memberItem: { display: 'flex', alignItems: 'center', padding: '0.65rem 0', cursor: 'pointer', borderBottom: '1px solid #F1F5F9' },
  memberInfo: { flex: 1, minWidth: 0 },
  memberNameRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' },
  memberName: { fontSize: '0.925rem', fontWeight: 650, color: '#111B21' },
  adminBadge: { fontSize: '0.68rem', fontWeight: 700, color: '#008069', border: '1px solid #008069', borderRadius: '4px', padding: '1px 5px', marginLeft: '6px' },
  memberRoleSubtitle: { fontSize: '0.78rem', color: '#667781' },
  messageBtn: { background: 'none', border: 'none', padding: '6px', cursor: 'pointer', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  addressBlock: { marginTop: '0.75rem', borderBottom: '1px solid #F1F5F9', paddingBottom: '0.65rem' },
  addressLabel: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 700, color: '#008069', marginBottom: '4px' },
  addressText: { fontSize: '0.85rem', color: '#334155', lineHeight: 1.4 }
};

export const orderInfoDesktopStyles: Record<string, React.CSSProperties> = {
  ...sharedOrderInfoStyles,
  container: {
    position: 'absolute', top: 0, right: 0, bottom: 0, width: '420px', backgroundColor: '#F0F2F5',
    borderLeft: '1px solid #D1D7DB', display: 'flex', flexDirection: 'column', zIndex: 100,
    boxShadow: '-4px 0 16px rgba(0,0,0,0.08)', fontFamily: '"Inter", "Segoe UI", sans-serif'
  },
  header: {
    height: '59px', backgroundColor: '#F0F2F5', borderBottom: '1px solid #D1D7DB',
    display: 'flex', alignItems: 'center', padding: '0 1rem', boxSizing: 'border-box'
  },
  headerTitleRow: { display: 'flex', alignItems: 'center', gap: '1.25rem' },
  closeBtn: {
    background: 'none', border: 'none', padding: '6px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%'
  },
  headerTitle: { fontSize: '1rem', fontWeight: 600, color: '#111B21' },
  profileSection: {
    backgroundColor: '#ffffff', padding: '1.75rem 1.25rem 1.25rem 1.25rem',
    display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  avatarLarge: {
    width: '120px', height: '120px', borderRadius: '50%', backgroundColor: '#E0F2FE',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem',
    boxShadow: '0 2px 10px rgba(0,0,0,0.08)'
  },
  sectionCard: {
    backgroundColor: '#ffffff', padding: '1rem 1.25rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex', flexDirection: 'column'
  },
  memberAvatar: {
    width: '40px', height: '40px', borderRadius: '50%', display: 'flex',
    alignItems: 'center', justifyContent: 'center', marginRight: '0.85rem', flexShrink: 0
  }
};

export const orderInfoMobileStyles: Record<string, React.CSSProperties> = {
  ...sharedOrderInfoStyles,
  container: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999,
    backgroundColor: '#F0F2F5', display: 'flex', flexDirection: 'column', overflow: 'hidden',
    fontFamily: '"Inter", "Segoe UI", sans-serif'
  },
  header: {
    backgroundColor: '#008069', color: '#ffffff',
    padding: 'calc(0.5rem + env(safe-area-inset-top, 0px)) 0.75rem 0.5rem 0.75rem',
    minHeight: 'calc(56px + env(safe-area-inset-top, 0px))', boxSizing: 'border-box',
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)', zIndex: 20, flexShrink: 0
  },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '1rem' },
  headerTitle: { fontSize: '1.15rem', fontWeight: 700, color: '#ffffff' },
  iconBtn: {
    background: 'none', border: 'none', padding: '4px', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff'
  },
  profileCard: {
    backgroundColor: '#ffffff', padding: '1.5rem 1rem 1.25rem 1rem',
    display: 'flex', flexDirection: 'column', alignItems: 'center', boxShadow: '0 1px 2px rgba(0,0,0,0.05)'
  },
  avatarLarge: {
    width: '100px', height: '100px', borderRadius: '50%', backgroundColor: '#E0F2FE',
    display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.85rem',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
  },
  card: {
    backgroundColor: '#ffffff', padding: '1rem 1.15rem', boxShadow: '0 1px 2px rgba(0,0,0,0.05)',
    display: 'flex', flexDirection: 'column'
  },
  sectionTitle: { fontSize: '0.85rem', fontWeight: 700, color: '#008069', textTransform: 'uppercase', letterSpacing: '0.04em' },
  memberAvatar: {
    width: '42px', height: '42px', borderRadius: '50%', display: 'flex',
    alignItems: 'center', justifyContent: 'center', marginRight: '0.85rem', flexShrink: 0
  },
  modalBackdrop: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000, display: 'flex', alignItems: 'flex-end'
  },
  modalContent: {
    backgroundColor: '#ffffff', width: '100%', borderTopLeftRadius: '16px', borderTopRightRadius: '16px',
    padding: '1.25rem 1rem', display: 'flex', flexDirection: 'column', gap: '1rem'
  },
  modalHeader: { borderBottom: '1px solid #E2E8F0', paddingBottom: '0.75rem' },
  modalName: { fontSize: '1.1rem', fontWeight: 700, color: '#111B21' },
  modalRole: { fontSize: '0.825rem', color: '#667781', marginTop: '2px' },
  modalActionBtn: {
    display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.75rem 1rem',
    backgroundColor: '#F0FDF4', border: '1px solid #DCFCE7', borderRadius: '8px',
    color: '#008069', fontWeight: 600, fontSize: '0.925rem', cursor: 'pointer'
  }
};
