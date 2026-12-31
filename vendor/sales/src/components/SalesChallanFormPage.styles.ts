import React from 'react';

export const CHALLAN_STATUS_OPTIONS = [
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Dispatched', value: 'DISPATCHED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const CHALLAN_UOM_OPTIONS = [
  { label: 'PCS (Pieces)', value: 'PCS' },
  { label: 'NOS (Numbers)', value: 'NOS' },
  { label: 'BOX (Boxes)', value: 'BOX' },
  { label: 'KG (Kilograms)', value: 'KG' },
  { label: 'LTR (Litres)', value: 'LTR' },
  { label: 'MTR (Metres)', value: 'MTR' },
  { label: 'SET (Sets)', value: 'SET' },
];

export const getChallanStatusBadgeStyle = (statusVal: string) => {
  switch (statusVal) {
    case 'DRAFT':
      return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
    case 'DISPATCHED':
      return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
    case 'DELIVERED':
      return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
    case 'CANCELLED':
      return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
    default:
      return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
  }
};

export const challanStyles: Record<string, React.CSSProperties> = {
  desktopPage: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    fontFamily: 'Inter, sans-serif',
  },
  desktopHeader: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.85rem 2rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
  },
  desktopCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem 1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
    marginBottom: '1.5rem',
  },
  desktopTableWrap: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    minHeight: '360px',
    paddingBottom: '6rem',
    overflow: 'visible',
  },
  mobilePage: {
    minHeight: '100vh',
    backgroundColor: '#f8fafc',
    paddingBottom: '5.5rem',
    fontFamily: 'Inter, sans-serif',
  },
  mobileHeader: {
    position: 'sticky',
    top: 0,
    zIndex: 20,
    backgroundColor: '#ffffff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  mobileCard: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    padding: '1rem',
  },
  mobileStickyBar: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderTop: '1px solid #e2e8f0',
    padding: '0.75rem 1rem',
    display: 'flex',
    gap: '0.5rem',
    zIndex: 30,
    boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
  },
  textarea: {
    width: '100%',
    padding: '0.65rem 0.85rem',
    fontSize: '0.85rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontFamily: 'inherit',
    outline: 'none',
    boxSizing: 'border-box',
  },
  label: {
    display: 'block',
    fontSize: '0.72rem',
    color: '#475569',
    fontWeight: 700,
    marginBottom: '0.25rem',
  },
  monoInput: {
    width: '100%',
    padding: '0.42rem 0.65rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: '0.82rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#1e293b',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: '#ffffff',
  },
  thCell: {
    padding: '0.65rem 0.75rem',
  },
  tdCell: {
    padding: '0.65rem 0.75rem',
  },
  sectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.75rem',
  },
  desktopSectionHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1rem',
  },
  mobileSectionTitle: {
    margin: 0,
    fontSize: '0.9rem',
    fontWeight: 650,
    color: '#1e293b',
  },
  desktopSectionTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 650,
    color: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  mobileAddBtn: {
    fontSize: '0.75rem',
    padding: '0.25rem 0.5rem',
  },
  desktopAddBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.35rem',
    fontSize: '0.82rem',
  },
  mobileLinesList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  },
  mobileEmptyLines: {
    padding: '1.5rem',
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: '0.8rem',
  },
  mobileLineCard: {
    border: '1px solid #f1f5f9',
    borderRadius: '8px',
    padding: '0.75rem',
    backgroundColor: '#f8fafc',
  },
  mobileLineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '0.5rem',
  },
  mobileLineIndex: {
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#2563eb',
  },
  mobileRemoveBtn: {
    border: 'none',
    background: 'transparent',
    color: '#ef4444',
    cursor: 'pointer',
  },
  mobileLineFields: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
  },
  mobileFieldLabel: {
    display: 'block',
    fontSize: '0.72rem',
    color: '#64748b',
    marginBottom: '0.2rem',
  },
  mobileTwoColGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '0.5rem',
  },
  mobileRefillRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    marginTop: '0.2rem',
  },
  mobileRefillLabel: {
    fontSize: '0.75rem',
    color: '#475569',
    cursor: 'pointer',
  },
  mobileRemarksTitle: {
    margin: '0 0 0.5rem 0',
    fontSize: '0.9rem',
    fontWeight: 650,
    color: '#1e293b',
  },
  desktopRemarksTitle: {
    margin: '0 0 0.85rem 0',
    fontSize: '1rem',
    fontWeight: 650,
    color: '#1e293b',
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  },
  linesTable: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: '0.82rem',
  },
  linesHeadRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    textAlign: 'left',
    color: '#475569',
  },
  desktopEmptyCell: {
    padding: '2rem',
    textAlign: 'center',
    color: '#94a3b8',
  },
  desktopLineRow: {
    borderBottom: '1px solid #f1f5f9',
    position: 'relative',
  },
  lineInput: {
    width: '100%',
    height: '36px',
  },
  refillCheckboxLabel: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.4rem',
    cursor: 'pointer',
  },
  refillCheckbox: {
    width: '16px',
    height: '16px',
    accentColor: '#2563eb',
  },
  refillCheckboxText: {
    fontSize: '0.78rem',
    color: '#475569',
  },
  naHint: {
    color: '#94a3b8',
    fontSize: '0.8rem',
    fontStyle: 'italic',
  },
  desktopRemoveCell: {
    padding: '0.65rem 0.75rem',
    textAlign: 'center',
  },
  desktopRemoveBtn: {
    border: 'none',
    backgroundColor: 'transparent',
    color: '#ef4444',
    cursor: 'pointer',
    padding: '0.25rem',
    borderRadius: '4px',
  },
};
