import React from 'react';
import { extraStyles } from './SettingsMobileExtra.styles';


const baseStyles: Record<string, React.CSSProperties> = {
  overflowHidden: { overflow: 'hidden' },
  flex1: { flex: 1 },
  flexBetween: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' },
  flexRowCenterGap: { display: 'flex', alignItems: 'center', gap: '8px' },
  container: {
    padding: '16px 16px 36px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    backgroundColor: '#F8FAFC',
    minHeight: '100%',
    boxSizing: 'border-box'
  },
  profileCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '18px 16px',
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)'
  },
  avatarWrapper: {
    position: 'relative',
    flexShrink: 0
  },
  avatarCircle: {
    width: '60px',
    height: '60px',
    borderRadius: '50%',
    backgroundColor: '#008069',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: '#FFFFFF',
    fontSize: '22px',
    fontWeight: 700,
    letterSpacing: '0.02em',
    boxShadow: '0 2px 6px rgba(0, 128, 105, 0.25)'
  },
  onlineStatusBadge: {
    position: 'absolute',
    bottom: '2px',
    right: '2px',
    width: '13px',
    height: '13px',
    borderRadius: '50%',
    backgroundColor: '#22C55E',
    border: '2px solid #FFFFFF'
  },
  profileDetails: {
    flex: 1,
    minWidth: 0
  },
  displayNameRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap'
  },
  displayName: {
    margin: 0,
    fontSize: '18px',
    fontWeight: 700,
    color: '#0F172A',
    lineHeight: '1.2'
  },
  verifiedPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '3px',
    padding: '1px 6px',
    backgroundColor: '#ECFDF5',
    color: '#008069',
    fontSize: '10px',
    fontWeight: 700,
    borderRadius: '8px'
  },
  emailText: {
    fontSize: '13px',
    color: '#64748B',
    marginTop: '3px',
    wordBreak: 'break-all'
  },
  metaRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: '6px'
  },
  tenantTag: {
    fontSize: '11px',
    fontWeight: 600,
    color: '#475569',
    backgroundColor: '#F1F5F9',
    padding: '2px 8px',
    borderRadius: '8px'
  },
  liveIndicator: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    color: '#16A34A',
    fontWeight: 600
  },
  greenPulseDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#22C55E'
  },
  accordionGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  accordionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    overflow: 'hidden',
    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)',
    transition: 'border-color 0.2s ease, box-shadow 0.2s ease'
  },
  accordionHeaderBtn: {
    width: '100%',
    minHeight: '54px',
    padding: '12px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'transparent',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background-color 0.15s ease'
  },
  accordionHeaderLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    minWidth: 0
  },
  accordionIconBox: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  accordionIconBoxGreen: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#ECFDF5',
    color: '#008069'
  },
  accordionIconBoxBlue: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#EFF6FF',
    color: '#2563EB'
  },
  accordionIconBoxEmerald: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#ECFDF5',
    color: '#059669'
  },
  accordionIconBoxSlate: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#F1F5F9',
    color: '#475569'
  },
  accordionTitleCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    minWidth: 0
  },
  accordionTitle: {
    fontSize: '14px',
    fontWeight: 600,
    color: '#0F172A'
  },
  accordionSubtitle: {
    fontSize: '12px',
    color: '#64748B',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: '220px'
  },
  accordionContentInner: {
    borderTop: '1px solid #F1F5F9'
  },
  bioTextContent: {
    padding: '14px 16px'
  },
  bioText: {
    margin: 0,
    fontSize: '14px',
    color: '#334155',
    lineHeight: '1.4',
    fontStyle: 'italic',
    flex: 1
  },
  inlineActionBtn: {
    background: '#F0FDF4',
    border: '1px solid #DCFCE7',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    color: '#008069',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    padding: '4px 10px',
    borderRadius: '8px',
    flexShrink: 0
  },
  listRow: {
    width: '100%',
    padding: '14px 16px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    border: 'none',
    borderBottom: '1px solid #F1F5F9',
    backgroundColor: 'transparent',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background-color 0.15s ease'
  },
  rowLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flex: 1,
    minWidth: 0
  },
  rowIconContainer: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0
  },
  rowIconContainerBlue: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#EFF6FF',
    color: '#2563EB'
  },
  rowIconContainerPurple: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#F5F3FF',
    color: '#7C3AED'
  },
  rowIconContainerGreen: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#ECFDF5',
    color: '#008069'
  },
  rowIconContainerGreenSync: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#F0FDF4',
    color: '#16A34A'
  },
  activeBranchBadge: {
    backgroundColor: '#EFF6FF',
    color: '#1D4ED8',
    padding: '2px 8px',
    borderRadius: '6px',
    fontWeight: 700,
    fontSize: '12px'
  },
  appIconBoxEmerald: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#ECFDF5',
    border: '1px solid #A7F3D0'
  },
  appIconBoxBlue: {
    width: '42px',
    height: '42px',
    borderRadius: '12px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    background: '#EFF6FF',
    border: '1px solid #BFDBFE'
  },
};

export const styles: Record<string, React.CSSProperties> = {
  ...baseStyles,
  ...extraStyles,
};
