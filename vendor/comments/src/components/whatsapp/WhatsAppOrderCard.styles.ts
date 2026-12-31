import React from 'react';

export const orderCardDesktopStyles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    padding: '18px 20px',
    boxShadow: '0 2px 10px rgba(0, 0, 0, 0.05)',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    fontFamily: '"Inter", sans-serif'
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '12px' },
  iconCircle: {
    width: '42px', height: '42px', borderRadius: '10px', backgroundColor: '#DCFCE7',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
  },
  orderTitle: { fontSize: '1.05rem', fontWeight: 800, color: '#0F172A' },
  subtitle: { fontSize: '0.8rem', color: '#64748B' },
  headerRight: { display: 'flex', alignItems: 'center', gap: '10px' },
  photoBtn: {
    display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 14px', borderRadius: '8px',
    backgroundColor: '#FFFFFF', border: '1.5px solid #008069', color: '#008069',
    fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer'
  },
  completeBtn: {
    display: 'flex', alignItems: 'center', gap: '6px', padding: '8px 16px', borderRadius: '8px',
    border: 'none', color: '#FFFFFF', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer'
  },
  progressContainer: { display: 'flex', flexDirection: 'column', gap: '4px' },
  progressLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748B', fontWeight: 600 },
  progressBarTrack: { height: '6px', backgroundColor: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' },
  progressBarFill: { height: '100%', transition: 'width 0.25s ease' },
  table: {
    width: '100%', borderCollapse: 'separate', borderSpacing: 0,
    border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden'
  },
  thRow: { backgroundColor: '#F8FAFC', borderBottom: '1px solid #E2E8F0' },
  th: { padding: '10px 14px', textAlign: 'left', fontSize: '0.78rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase' },
  tr: { borderBottom: '1px solid #E2E8F0', transition: 'background-color 0.15s ease' },
  td: { padding: '10px 14px', fontSize: '0.875rem', borderBottom: '1px solid #F1F5F9' },
  orderedBadge: {
    display: 'inline-flex', padding: '3px 8px', borderRadius: '6px', backgroundColor: '#EFF6FF',
    border: '1px solid #BFDBFE', color: '#1D4ED8', fontWeight: 700, fontSize: '0.8rem'
  },
  stepperContainer: {
    display: 'inline-flex', alignItems: 'center', gap: '6px', backgroundColor: '#ECFDF5',
    border: '1px solid #A7F3D0', borderRadius: '6px', padding: '2px 6px'
  },
  stepperBtn: {
    background: '#FFFFFF', border: '1px solid #A7F3D0', borderRadius: '4px', width: '22px',
    height: '22px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
  },
  stepperValue: { fontSize: '0.85rem', fontWeight: 800, color: '#065F46', padding: '0 4px' }
};

export const orderCardMobileStyles: Record<string, React.CSSProperties> = {
  card: {
    backgroundColor: '#FFFFFF', borderRadius: '16px', border: '1px solid #E2E8F0', padding: '14px',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)', display: 'flex', flexDirection: 'column',
    gap: '12px', fontFamily: '"Inter", sans-serif'
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '10px' },
  iconCircle: {
    width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#DCFCE7',
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
  },
  orderTitle: { fontSize: '0.95rem', fontWeight: 800, color: '#0F172A' },
  customerName: { fontSize: '0.78rem', color: '#64748B' },
  statusPill: { fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '12px' },
  progressContainer: { display: 'flex', flexDirection: 'column', gap: '4px' },
  progressLabels: { display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: '#64748B', fontWeight: 600 },
  progressText: {},
  progressPercent: { color: '#008069', fontWeight: 700 },
  progressBarTrack: { height: '6px', backgroundColor: '#F1F5F9', borderRadius: '3px', overflow: 'hidden' },
  progressBarFill: { height: '100%', transition: 'width 0.25s ease' },
  itemsList: { display: 'flex', flexDirection: 'column', gap: '8px' },
  itemRow: {
    padding: '10px 12px', borderRadius: '12px', border: '1px solid #E2E8F0',
    display: 'flex', flexDirection: 'column', gap: '8px', transition: 'all 0.15s ease'
  },
  itemTopLine: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  productNameBlock: { display: 'flex', alignItems: 'center', gap: '6px' },
  itemIndex: { fontSize: '0.75rem', fontWeight: 700, color: '#64748B' },
  productName: { fontSize: '0.88rem', fontWeight: 700, color: '#0F172A' },
  attributesGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  orderedCol: { display: 'flex', flexDirection: 'column', gap: '3px' },
  packedCol: { display: 'flex', flexDirection: 'column', gap: '3px' },
  attrLabel: { fontSize: '0.68rem', fontWeight: 600, color: '#64748B', textTransform: 'uppercase' },
  orderedBadge: {
    display: 'inline-flex', alignItems: 'center', padding: '4px 8px', borderRadius: '6px',
    backgroundColor: '#EFF6FF', border: '1px solid #BFDBFE', color: '#1D4ED8', fontSize: '0.8rem', fontWeight: 700
  },
  stepperContainer: {
    display: 'inline-flex', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: '#ECFDF5', border: '1px solid #A7F3D0', borderRadius: '6px', padding: '2px 4px'
  },
  stepperBtn: {
    background: '#FFFFFF', border: '1px solid #A7F3D0', borderRadius: '4px', width: '24px',
    height: '24px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
  },
  stepperValue: { fontSize: '0.85rem', fontWeight: 800, color: '#065F46', padding: '0 6px' },
  actionRow: { display: 'flex', gap: '8px', marginTop: '4px' },
  photoBtn: {
    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
    padding: '9px', borderRadius: '10px', backgroundColor: '#FFFFFF', border: '1.5px solid #008069',
    color: '#008069', fontWeight: 700, fontSize: '0.825rem', cursor: 'pointer'
  },
  completeBtn: {
    flex: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px',
    padding: '9px', borderRadius: '10px', border: 'none', color: '#FFFFFF', fontWeight: 700,
    fontSize: '0.825rem', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0, 128, 105, 0.3)'
  }
};
