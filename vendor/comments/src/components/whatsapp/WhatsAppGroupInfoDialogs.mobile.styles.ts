import React from 'react';

export const styles = {
  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '1rem'
  },
  bottomSheetBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1100,
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    padding: 0
  },
  modalContent: {
    backgroundColor: '#ffffff',
    width: '100%',
    boxSizing: 'border-box',
    borderTopLeftRadius: '16px',
    borderTopRightRadius: '16px',
    padding: '1.25rem 1rem calc(1.25rem + env(safe-area-inset-bottom, 0px)) 1rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem'
  },
  modalHeader: {
    borderBottom: '1px solid #E2E8F0',
    paddingBottom: '0.75rem'
  },
  modalName: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#111B21'
  },
  modalRole: {
    fontSize: '0.825rem',
    color: '#667781',
    marginTop: '2px'
  },
  modalActionBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    backgroundColor: '#F0FDF4',
    border: '1px solid #DCFCE7',
    borderRadius: '8px',
    color: '#008069',
    fontWeight: 600,
    fontSize: '0.925rem',
    cursor: 'pointer'
  },
  modalDangerBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    padding: '0.75rem 1rem',
    backgroundColor: '#FEF2F2',
    border: '1px solid #FEE2E2',
    borderRadius: '8px',
    color: '#EA4335',
    fontWeight: 600,
    fontSize: '0.925rem',
    cursor: 'pointer'
  },
  confirmModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '340px',
    padding: '1.5rem 1.25rem',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    gap: '0.75rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
  },
  dangerIconCircle: {
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: '#FEE2E2',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '0.25rem'
  },
  confirmTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: '#111B21',
    margin: 0
  },
  confirmDesc: {
    fontSize: '0.85rem',
    color: '#64748B',
    lineHeight: 1.45,
    margin: '0 0 0.5rem 0'
  },
  confirmActionRow: {
    display: 'flex',
    width: '100%',
    gap: '0.75rem'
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
  settingsModalContent: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    width: '100%',
    maxWidth: '360px',
    padding: '1.25rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)'
  },
  settingsModalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottom: '1px solid #E2E8F0',
    paddingBottom: '0.75rem'
  },
  settingsModalTitleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem'
  },
  settingsModalTitle: {
    margin: 0,
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#111B21'
  },
  closeIconBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  settingToggleItem: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '0.65rem 0',
    borderBottom: '1px solid #F1F5F9'
  },
  settingToggleLabel: {
    fontSize: '0.875rem',
    fontWeight: 600,
    color: '#111B21'
  },
  settingToggleSublabel: {
    fontSize: '0.75rem',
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
