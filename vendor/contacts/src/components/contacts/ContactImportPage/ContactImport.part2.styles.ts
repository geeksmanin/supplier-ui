import React from 'react';

export const contactImportStylesPart2 = {

  strategyGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
  } as React.CSSProperties,

  strategyCard: {
    padding: '1rem',
    borderRadius: '10px',
    border: '2px solid #e2e8f0',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  strategyCardActive: {
    padding: '1rem',
    borderRadius: '10px',
    border: '2px solid #0284c7',
    backgroundColor: '#f0f9ff',
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  strategyHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '0.4rem',
  } as React.CSSProperties,

  strategyTitle: {
    fontWeight: 700,
    fontSize: '0.875rem',
    color: '#0369a1',
  } as React.CSSProperties,

  strategyDesc: {
    margin: 0,
    fontSize: '0.775rem',
    color: '#475569',
    lineHeight: 1.4,
  } as React.CSSProperties,

  // Table wrapper & toolbar
  tableHeaderBar: {
    padding: '0.75rem 1.5rem',
    borderBottom: '1px solid #f1f5f9',
    display: 'flex',
    flexWrap: 'wrap',
    gap: '0.75rem',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fafafa',
  } as React.CSSProperties,

  tableFilterGroup: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
  } as React.CSSProperties,

  filterPillActive: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#0284c7',
    color: '#ffffff',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  filterPillInactive: {
    padding: '0.25rem 0.75rem',
    borderRadius: '20px',
    fontSize: '0.75rem',
    fontWeight: 700,
    border: 'none',
    cursor: 'pointer',
    backgroundColor: '#f1f5f9',
    color: '#475569',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  filterLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#64748b',
  } as React.CSSProperties,

  searchContainer: {
    position: 'relative',
    width: '200px',
  } as React.CSSProperties,

  searchIcon: {
    position: 'absolute',
    left: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: '#94a3b8',
  } as React.CSSProperties,

  searchInput: {
    width: '100%',
    padding: '0.4rem 0.6rem 0.4rem 2rem',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.775rem',
    outline: 'none',
    backgroundColor: '#ffffff',
  } as React.CSSProperties,

  actionsGroup: {
    display: 'flex',
    gap: '0.5rem',
    alignItems: 'center',
    flexWrap: 'wrap',
  } as React.CSSProperties,

  btnSecondary: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnDangerOutline: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#ffffff',
    border: '1px solid #cbd5e1',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#dc2626',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnDangerFilled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.75rem',
    backgroundColor: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '6px',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#dc2626',
    cursor: 'pointer',
  } as React.CSSProperties,

  btnWarningFilled: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.3rem',
    padding: '0.4rem 0.85rem',
    backgroundColor: '#fff7ed',
    border: '1px solid #fed7aa',
    borderRadius: '6px',
    fontSize: '0.775rem',
    fontWeight: 600,
    color: '#c2410c',
    cursor: 'pointer',
  } as React.CSSProperties,
};
