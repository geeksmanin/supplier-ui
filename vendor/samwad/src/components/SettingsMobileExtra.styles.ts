import React from 'react';

export const extraStyles: Record<string, React.CSSProperties> = {
  androidVersionPill: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#0284C7',
    backgroundColor: '#E0F2FE',
    padding: '2px 8px',
    borderRadius: '6px'
  },
  rowLabelWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  rowLabel: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0F172A'
  },
  rowSubtitle: {
    fontSize: '12px',
    color: '#64748B'
  },
  rowRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    flexShrink: 0
  },
  rowValue: {
    fontSize: '13px',
    color: '#64748B',
    fontWeight: 500
  },
  activeSyncBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    fontSize: '12px',
    fontWeight: 600,
    color: '#16A34A',
    backgroundColor: '#F0FDF4',
    padding: '2px 8px',
    borderRadius: '10px',
    border: '1px solid #DCFCE7'
  },
  greenDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#22C55E'
  },
  appCardRow: {
    padding: '14px 16px',
    borderBottom: '1px solid #F1F5F9',
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    cursor: 'pointer',
    transition: 'background-color 0.15s ease'
  },
  appIconBox: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    border: '1px solid',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  appInfoCol: {
    flex: 1,
    minWidth: 0
  },
  appTitleLine: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  appTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0F172A'
  },
  apkBadge: {
    fontSize: '10px',
    backgroundColor: '#E0F2FE',
    color: '#0369A1',
    padding: '1px 6px',
    borderRadius: '6px',
    fontWeight: 700
  },
  installedBadge: {
    fontSize: '10px',
    backgroundColor: '#DCFCE7',
    color: '#166534',
    padding: '1px 6px',
    borderRadius: '6px',
    fontWeight: 700
  },
  homeScreenBadge: {
    fontSize: '10px',
    backgroundColor: '#FEF3C7',
    color: '#92400E',
    padding: '1px 6px',
    borderRadius: '6px',
    fontWeight: 700
  },
  appDesc: {
    fontSize: '12px',
    color: '#64748B',
    marginTop: '2px',
    lineHeight: '1.3'
  },
  appActionIcon: {
    flexShrink: 0,
    width: '32px',
    height: '32px',
    borderRadius: '8px',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  instructionBanner: {
    margin: '12px 16px 14px 16px',
    padding: '12px 14px',
    backgroundColor: '#FEF3C7',
    border: '1px solid #FDE68A',
    borderRadius: '12px',
    fontSize: '12px',
    color: '#92400E',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px'
  },
  instructionCloseBtn: {
    border: 'none',
    background: 'transparent',
    color: '#92400E',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  infoRow: {
    padding: '14px 16px',
    borderBottom: '1px solid #F1F5F9',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  infoKey: {
    fontSize: '13px',
    color: '#334155',
    fontWeight: 500
  },
  versionPill: {
    fontSize: '12px',
    fontWeight: 600,
    color: '#008069',
    backgroundColor: '#ECFDF5',
    padding: '2px 8px',
    borderRadius: '8px'
  },
  updateButton: {
    width: 'calc(100% - 32px)',
    margin: '12px 16px 14px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '11px 14px',
    backgroundColor: '#008069',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '10px',
    fontSize: '13px',
    fontWeight: 600,
    transition: 'background-color 0.2s ease',
    boxShadow: '0 1px 3px rgba(0, 128, 105, 0.25)'
  },
  logoutButton: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    padding: '14px',
    backgroundColor: '#FEF2F2',
    color: '#DC2626',
    border: '1px solid #FEE2E2',
    borderRadius: '14px',
    fontSize: '14px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.15s ease'
  },
  appFooter: {
    textAlign: 'center',
    marginTop: '6px',
    paddingBottom: '20px',
    fontSize: '11px',
    color: '#94A3B8',
    letterSpacing: '0.02em',
    lineHeight: '1.4'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
    backdropFilter: 'blur(3px)',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'center',
    zIndex: 100
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    width: '100%',
    maxWidth: '480px',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    padding: '18px 20px 28px 20px',
    boxSizing: 'border-box',
    boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.12)'
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: '12px',
    borderBottom: '1px solid #F1F5F9'
  },
  modalTitle: {
    margin: 0,
    fontSize: '16px',
    fontWeight: 700,
    color: '#0F172A'
  },
  modalCloseBtn: {
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  modalBody: {
    padding: '16px 0 12px 0',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  modalSubtitle: {
    margin: 0,
    fontSize: '13px',
    color: '#64748B',
    lineHeight: '1.4'
  },
  bioTextarea: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #CBD5E1',
    fontSize: '14px',
    color: '#0F172A',
    fontFamily: 'inherit',
    boxSizing: 'border-box',
    outline: 'none',
    resize: 'none'
  },
  charCounter: {
    textAlign: 'right',
    fontSize: '11px',
    color: '#94A3B8'
  },
  modalFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '12px'
  },
  btnSecondary: {
    padding: '10px 16px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0',
    backgroundColor: '#FFFFFF',
    color: '#475569',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer'
  },
  btnPrimary: {
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    backgroundColor: '#008069',
    color: '#FFFFFF',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    boxShadow: '0 1px 3px rgba(0, 128, 105, 0.3)'
  },
  optionRow: {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 14px',
    borderRadius: '12px',
    border: '1px solid',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'all 0.15s ease'
  },
  syncDetailBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    overflow: 'hidden'
  },
  syncDetailItem: {
    padding: '10px 14px',
    borderBottom: '1px solid #E2E8F0',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '13px'
  },
  syncKey: {
    color: '#64748B',
    fontWeight: 500
  },
  syncVal: {
    color: '#0F172A',
    fontWeight: 600
  }
};
