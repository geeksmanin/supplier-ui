import React from 'react';

export const branchFormStyles: Record<string, React.CSSProperties> = {
  desktopStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
    width: '100%',
    boxSizing: 'border-box',
  },
  mobileStack: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
    width: '100%',
    boxSizing: 'border-box',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.5rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
  },
  mobileCard: {
    backgroundColor: '#ffffff',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    padding: '1.25rem',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1.25rem',
  },
  mobileCardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    marginBottom: '1rem',
  },
  cardHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1.25rem',
  },
  mobileCardHeaderRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '1rem',
  },
  cardTitle: {
    margin: 0,
    fontSize: '1rem',
    fontWeight: 600,
    color: '#0f172a',
  },
  mobileCardTitle: {
    margin: 0,
    fontSize: '0.95rem',
    fontWeight: 700,
    color: '#0f172a',
  },
  gridTwoCol: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  },
  fieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.85rem',
  },
  label: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.35rem',
  },
  mobileLabel: {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#334155',
    marginBottom: '0.25rem',
  },
  smallLabel: {
    display: 'block',
    fontSize: '0.725rem',
    fontWeight: 600,
    color: '#475569',
    marginBottom: '0.2rem',
  },
  hint: {
    fontSize: '0.725rem',
    color: '#64748b',
  },
  subAreaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '1rem',
    padding: '1.25rem',
    backgroundColor: '#f8fafc',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
  },
  subAreaHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    marginBottom: '0.35rem',
  },
  mobileLabelWithDot: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.35rem',
    marginBottom: '0.25rem',
  },
  subAreaLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#334155',
  },
  subAreaHint: {
    fontSize: '0.7rem',
    color: '#64748b',
  },
  fullWidth: {
    width: '100%',
  },
  holidayGrid: {
    display: 'grid',
    gridTemplateColumns: '1.5fr 2fr 1.5fr auto',
    gap: '0.75rem',
    marginBottom: '1.25rem',
    alignItems: 'end',
  },
  holidayTableWrap: {
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    overflow: 'hidden',
  },
  holidayTable: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.85rem',
  },
  holidayHeadRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
  },
  holidayTh: {
    padding: '0.6rem 1rem',
    fontWeight: 600,
    color: '#475569',
  },
  holidayTd: {
    padding: '0.6rem 1rem',
  },
  trashBtn: {
    background: 'none',
    border: 'none',
    color: '#ef4444',
    cursor: 'pointer',
    padding: '4px',
  },
};

export const getDotStyle = (color: string, size = 8): React.CSSProperties => ({
  display: 'inline-block',
  width: `${size}px`,
  height: `${size}px`,
  borderRadius: '50%',
  backgroundColor: color,
});
