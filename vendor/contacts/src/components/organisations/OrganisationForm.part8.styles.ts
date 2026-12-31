import React from 'react';

export const orgFormStylesPart8 = {

  tableActionsCell: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  } as React.CSSProperties,

  primaryPOCBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBtnActive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: '1px solid #16a34a',
    backgroundColor: 'rgba(34,197,94,0.15)',
    color: '#15803d',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBtnInactive: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    padding: '3px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    cursor: 'pointer',
    border: '1px solid #cbd5e1',
    backgroundColor: '#f8fafc',
    color: '#64748b',
    transition: 'all 0.15s ease',
  } as React.CSSProperties,

  primaryPOCBadge: {
    backgroundColor: 'rgba(34,197,94,0.1)',
    color: '#15803d',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 700,
    marginRight: '4px',
  } as React.CSSProperties,

  autoLinkedBadge: {
    backgroundColor: '#eff6ff',
    color: '#1d4ed8',
    border: '1px solid #bfdbfe',
    padding: '2px 6px',
    borderRadius: '10px',
    fontSize: '0.7rem',
    fontWeight: 600,
  } as React.CSSProperties,

  newContactBadge: {
    backgroundColor: 'rgba(59,130,246,0.1)',
    color: '#1d4ed8',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '0.75rem',
    fontWeight: 600,
  } as React.CSSProperties,

  existingContactText: {
    color: '#94a3b8',
    fontSize: '0.75rem',
  } as React.CSSProperties,

  contactModalGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    marginBottom: '1rem',
  } as React.CSSProperties,

  contactModalFieldWrap: {
    marginBottom: '1.25rem',
  } as React.CSSProperties,
};
