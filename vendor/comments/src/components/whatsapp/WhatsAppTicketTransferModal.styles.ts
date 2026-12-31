import React from 'react';

const sharedTransferStyles: Record<string, React.CSSProperties> = {
  branchScrollContainer: {
    display: 'flex', alignItems: 'center', gap: '8px', overflowX: 'auto',
    paddingBottom: '4px', marginBottom: '10px'
  },
  branchPill: {
    display: 'flex', alignItems: 'center', gap: '6px', padding: '6px 12px',
    borderRadius: '20px', fontSize: '12px', border: '1px solid', cursor: 'pointer',
    whiteSpace: 'nowrap', flexShrink: 0, transition: 'all 0.15s ease'
  },
  closeBtn: {
    background: 'none', border: 'none', padding: '8px', cursor: 'pointer', borderRadius: '50%'
  },
  sectionTitle: {
    fontSize: '13px', fontWeight: 700, color: '#334155', marginBottom: '8px',
    textTransform: 'uppercase', letterSpacing: '0.3px'
  },
  searchInput: {
    border: 'none', background: 'transparent', outline: 'none', width: '100%',
    fontSize: '14px', color: '#111B21'
  },
  emptyList: { textAlign: 'center', padding: '16px', fontSize: '13px', color: '#94A3B8' },
  staffAvatar: {
    width: '32px', height: '32px', borderRadius: '50%', display: 'flex',
    alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '12px', color: '#166534'
  },
  staffName: { fontSize: '14px', fontWeight: 600, color: '#111B21' },
  staffRole: { fontSize: '11px', color: '#667781' },
  checkIcon: {
    width: '24px', height: '24px', borderRadius: '50%', backgroundColor: '#DCFCE7',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  presetChips: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  chip: { border: 'none', padding: '6px 12px', borderRadius: '16px', fontSize: '12px', fontWeight: 600, cursor: 'pointer' },
  textarea: {
    width: '100%', boxSizing: 'border-box', border: '1px solid #E2E8F0', borderRadius: '8px',
    padding: '8px 12px', fontSize: '13px', color: '#111B21', outline: 'none',
    resize: 'none', fontFamily: 'inherit'
  }
};

export const ticketTransferDesktopStyles: Record<string, React.CSSProperties> = {
  ...sharedTransferStyles,
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(17, 27, 33, 0.6)',
    zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(3px)'
  },
  dialog: {
    backgroundColor: '#FFFFFF', borderRadius: '16px', width: '480px', maxWidth: '90vw',
    padding: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)', display: 'flex', flexDirection: 'column'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: '16px', borderBottom: '1px solid #F1F5F9'
  },
  headerIcon: {
    width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#DCFCE7',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  title: { margin: 0, fontSize: '18px', fontWeight: 700, color: '#111B21' },
  subtitle: { fontSize: '13px', color: '#667781', marginTop: '2px' },
  form: { display: 'flex', flexDirection: 'column', marginTop: '16px' },
  searchBox: {
    display: 'flex', alignItems: 'center', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0',
    borderRadius: '8px', padding: '8px 12px', gap: '8px', marginBottom: '8px',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  },
  staffListContainer: {
    maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column',
    gap: '6px', border: '1px solid #F1F5F9', borderRadius: '8px', padding: '4px'
  },
  staffRow: {
    display: 'flex', alignItems: 'center', padding: '8px 12px', borderRadius: '8px',
    border: '1px solid #F0F2F5', cursor: 'pointer', gap: '12px'
  },
  actionRow: { display: 'flex', gap: '12px', marginTop: '20px' },
  cancelBtn: {
    flex: 1, padding: '10px 16px', backgroundColor: '#F1F5F9', color: '#475569',
    border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
  },
  confirmBtn: {
    flex: 2, padding: '10px 16px', backgroundColor: '#008069', color: '#FFFFFF',
    border: 'none', borderRadius: '8px', fontSize: '14px', fontWeight: 700, cursor: 'pointer'
  }
};

export const ticketTransferMobileStyles: Record<string, React.CSSProperties> = {
  ...sharedTransferStyles,
  overlay: {
    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(17, 27, 33, 0.6)',
    zIndex: 9999, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', backdropFilter: 'blur(3px)'
  },
  sheet: {
    backgroundColor: '#FFFFFF', borderTopLeftRadius: '20px', borderTopRightRadius: '20px',
    padding: '12px 16px 24px', maxHeight: '90dvh', display: 'flex', flexDirection: 'column',
    boxShadow: '0 -4px 20px rgba(0,0,0,0.15)', animation: 'slideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
  },
  dragHandle: {
    width: '40px', height: '4px', backgroundColor: '#CBD5E1', borderRadius: '2px', margin: '0 auto 12px auto'
  },
  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    paddingBottom: '12px', borderBottom: '1px solid #F1F5F9'
  },
  headerIcon: {
    width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#DCFCE7',
    display: 'flex', alignItems: 'center', justifyContent: 'center'
  },
  title: { margin: 0, fontSize: '16px', fontWeight: 700, color: '#111B21' },
  subtitle: { fontSize: '12px', color: '#667781', marginTop: '2px' },
  form: { display: 'flex', flexDirection: 'column', marginTop: '12px', overflowY: 'auto' },
  searchBox: {
    display: 'flex', alignItems: 'center', backgroundColor: '#F8FAFC', border: '1px solid #E2E8F0',
    borderRadius: '10px', padding: '8px 12px', gap: '8px', marginBottom: '8px',
    transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
  },
  staffListContainer: {
    maxHeight: '180px', overflowY: 'auto', display: 'flex', flexDirection: 'column',
    gap: '6px', border: '1px solid #F1F5F9', borderRadius: '10px', padding: '4px'
  },
  staffRow: {
    display: 'flex', alignItems: 'center', padding: '8px 10px', borderRadius: '8px',
    border: '1px solid #F0F2F5', cursor: 'pointer', gap: '10px'
  },
  actionRow: { display: 'flex', gap: '10px', marginTop: '16px' },
  cancelBtn: {
    flex: 1, padding: '12px', backgroundColor: '#F1F5F9', color: '#475569',
    border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
  },
  confirmBtn: {
    flex: 2, padding: '12px', backgroundColor: '#008069', color: '#FFFFFF',
    border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: 700, cursor: 'pointer'
  }
};
