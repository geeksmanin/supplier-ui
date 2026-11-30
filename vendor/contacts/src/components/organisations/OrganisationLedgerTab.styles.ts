import React from 'react';

export const ledgerStyles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
    width: '100%',
  } as React.CSSProperties,
  toolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '1rem',
    backgroundColor: '#f8fafc',
    padding: '1rem 1.25rem',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,
  stockToolbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '0.75rem',
  } as React.CSSProperties,
  title: {
    margin: 0,
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#0f172a',
  } as React.CSSProperties,
  subtitle: {
    margin: '2px 0 0',
    fontSize: '0.78rem',
    color: '#64748b',
  } as React.CSSProperties,
  controlsGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexWrap: 'wrap',
  } as React.CSSProperties,
  dateInput: {
    width: '135px',
    height: '34px',
    fontSize: '0.8125rem',
  } as React.CSSProperties,
  stockDateInput: {
    width: '135px',
    height: '32px',
  } as React.CSSProperties,
  toText: {
    color: '#94a3b8',
    fontSize: '0.8125rem',
  } as React.CSSProperties,
  filterLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,
  actionBtn: {
    padding: '0.35rem 0.75rem',
    fontSize: '0.8125rem',
  } as React.CSSProperties,
  btnIcon: {
    marginRight: '0.25rem',
  } as React.CSSProperties,
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '1rem',
  } as React.CSSProperties,
  statCardWhite: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    padding: '1rem',
    border: '1px solid #e2e8f0',
  } as React.CSSProperties,
  statCardGreen: {
    backgroundColor: '#f0fdf4',
    borderRadius: '10px',
    padding: '1rem',
    border: '1px solid #bbf7d0',
  } as React.CSSProperties,
  statCardRed: {
    backgroundColor: '#fef2f2',
    borderRadius: '10px',
    padding: '1rem',
    border: '1px solid #fecaca',
  } as React.CSSProperties,
  statCardBlue: {
    backgroundColor: '#eff6ff',
    borderRadius: '10px',
    padding: '1rem',
    border: '1.5px solid #bfdbfe',
  } as React.CSSProperties,
  statLabelMuted: {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#64748b',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  statLabelGreen: {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#166534',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  statLabelRed: {
    fontSize: '0.72rem',
    fontWeight: 600,
    color: '#991b1b',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  statLabelBlue: {
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#1e40af',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  statValDark: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#1e293b',
    marginTop: '2px',
  } as React.CSSProperties,
  stockStatValDark: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#334155',
    marginTop: '2px',
  } as React.CSSProperties,
  statValGreen: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#15803d',
    marginTop: '2px',
  } as React.CSSProperties,
  stockStatValGreen: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#15803d',
    marginTop: '2px',
  } as React.CSSProperties,
  statValRed: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#b91c1c',
    marginTop: '2px',
  } as React.CSSProperties,
  stockStatValRed: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#b91c1c',
    marginTop: '2px',
  } as React.CSSProperties,
  stockStatValBlue: {
    fontSize: '1.4rem',
    fontWeight: 800,
    color: '#1d4ed8',
    marginTop: '2px',
  } as React.CSSProperties,
  tableContainer: {
    backgroundColor: '#ffffff',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    overflow: 'hidden',
  } as React.CSSProperties,
  overflowAuto: {
    overflowX: 'auto',
  } as React.CSSProperties,
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.8125rem',
  } as React.CSSProperties,
  thRow: {
    backgroundColor: '#f8fafc',
    borderBottom: '1px solid #e2e8f0',
    color: '#475569',
  } as React.CSSProperties,
  th: {
    padding: '0.75rem 1rem',
    fontWeight: 600,
  } as React.CSSProperties,
  thRight: {
    padding: '0.75rem 1rem',
    fontWeight: 600,
    textAlign: 'right',
  } as React.CSSProperties,
  thPlain: {
    padding: '0.75rem 1rem',
  } as React.CSSProperties,
  openingRow: {
    backgroundColor: '#faf5ff',
    borderBottom: '1px dashed #e9d5ff',
    fontStyle: 'italic',
  } as React.CSSProperties,
  dataRow: {
    borderBottom: '1px solid #f1f5f9',
  } as React.CSSProperties,
  td: {
    padding: '0.625rem 1rem',
  } as React.CSSProperties,
  tdMuted: {
    padding: '0.625rem 1rem',
    color: '#64748b',
  } as React.CSSProperties,
  tdBoldPurple: {
    padding: '0.625rem 1rem',
    fontWeight: 600,
    color: '#6b21a8',
  } as React.CSSProperties,
  tdRight: {
    padding: '0.625rem 1rem',
    textAlign: 'right',
  } as React.CSSProperties,
  tdRightBold: {
    padding: '0.625rem 1rem',
    textAlign: 'right',
    fontWeight: 700,
  } as React.CSSProperties,
  tdNowrap: {
    padding: '0.625rem 1rem',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,
  tdBold: {
    padding: '0.625rem 1rem',
    fontWeight: 600,
  } as React.CSSProperties,
  tdSlate: {
    padding: '0.625rem 1rem',
    color: '#475569',
  } as React.CSSProperties,
  tdDarkSlate: {
    padding: '0.625rem 1rem',
    color: '#334155',
  } as React.CSSProperties,
  tdDebit: {
    padding: '0.625rem 1rem',
    textAlign: 'right',
    fontWeight: 600,
  } as React.CSSProperties,
  tdStockDebit: {
    padding: '0.625rem 1rem',
    textAlign: 'right',
    color: '#15803d',
    fontWeight: 600,
  } as React.CSSProperties,
  tdStockCredit: {
    padding: '0.625rem 1rem',
    textAlign: 'right',
    color: '#b91c1c',
    fontWeight: 600,
  } as React.CSSProperties,
  voucherBadge: {
    fontSize: '0.7rem',
    fontWeight: 700,
    backgroundColor: '#f1f5f9',
    padding: '0.15rem 0.4rem',
    borderRadius: '4px',
  } as React.CSSProperties,
  loadingBox: {
    padding: '3rem',
    textAlign: 'center',
    color: '#64748b',
  } as React.CSSProperties,
  emptyBox: {
    padding: '3rem',
    textAlign: 'center',
    color: '#94a3b8',
  } as React.CSSProperties,
  emptyIcon: {
    margin: '0 auto 0.5rem auto',
    opacity: 0.5,
  } as React.CSSProperties,
  filterBar: {
    display: 'flex',
    gap: '1rem',
    flexWrap: 'wrap',
    backgroundColor: '#f8fafc',
    padding: '0.75rem 1rem',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    alignItems: 'center',
  } as React.CSSProperties,
  filterItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  } as React.CSSProperties,
  selectWrapper: {
    width: '150px',
  } as React.CSSProperties,
  flexGap8: {
    display: 'flex',
    gap: '8px',
  } as React.CSSProperties,
};
