import React from 'react';

export const contactListStylesPart6 = {

  mobileDeleteBtn: {
    padding: '0.65rem 0.75rem',
    borderRadius: '10px',
    backgroundColor: '#fee2e2',
    color: '#b91c1c',
    border: 'none',
    fontWeight: 700,
    fontSize: '0.825rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  } as React.CSSProperties,

  modalBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  } as React.CSSProperties,

  modalCard: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #e2e8f0',
    padding: '2rem',
    width: '400px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    display: 'flex',
    flexDirection: 'column',
    gap: '1.25rem',
  } as React.CSSProperties,

  modalCloseBtn: {
    border: 'none',
    background: 'none',
    fontSize: '1.25rem',
    color: '#94a3b8',
    cursor: 'pointer',
  } as React.CSSProperties,

  modalTitle: {
    margin: 0,
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0f172a',
  } as React.CSSProperties,

  modalDescription: {
    margin: 0,
    fontSize: '0.85rem',
    color: '#64748b',
    lineHeight: 1.4,
  } as React.CSSProperties,

  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  } as React.CSSProperties,

  modalFieldCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.35rem',
  } as React.CSSProperties,

  modalLabel: {
    fontSize: '0.8rem',
    fontWeight: 600,
    color: '#475569',
  } as React.CSSProperties,

  modalInput: {
    padding: '0.5rem 0.75rem',
    border: '1px solid #cbd5e1',
    borderRadius: '8px',
    fontSize: '0.9rem',
    outline: 'none',
    width: '100%',
    boxSizing: 'border-box',
  } as React.CSSProperties,

  modalAlertDanger: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#fef2f2',
    border: '1px solid #fee2e2',
    color: '#ef4444',
    fontSize: '0.8rem',
    fontWeight: 500,
  } as React.CSSProperties,

  modalAlertSuccess: {
    padding: '0.75rem',
    borderRadius: '8px',
    backgroundColor: '#ecfdf5',
    border: '1px solid #d1fae5',
    color: '#059669',
    fontSize: '0.8rem',
    fontWeight: 500,
  } as React.CSSProperties,

  modalFooter: {
    display: 'flex',
    gap: '0.75rem',
    justifyContent: 'flex-end',
    marginTop: '0.5rem',
  } as React.CSSProperties,

  docRowCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8fafc',
    padding: '0.75rem 1rem',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  } as React.CSSProperties,

  docNameWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.75rem',
    overflow: 'hidden',
    marginRight: '1rem',
  } as React.CSSProperties,

  docNameText: {
    fontSize: '0.875rem',
    fontWeight: 500,
    color: '#334155',
    textOverflow: 'ellipsis',
    overflow: 'hidden',
    whiteSpace: 'nowrap',
  } as React.CSSProperties,

  docActionsWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
    flexShrink: 0,
  } as React.CSSProperties,

  docViewBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    color: '#2563eb',
    backgroundColor: '#eff6ff',
    padding: '0.375rem 0.75rem',
    borderRadius: '6px',
    fontWeight: 600,
    textDecoration: 'none',
    border: '1px solid #dbeafe',
    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
    cursor: 'pointer',
  } as React.CSSProperties,

  docDownloadBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.25rem',
    fontSize: '0.75rem',
    color: '#16a34a',
    backgroundColor: '#f0fdf4',
    padding: '0.375rem 0.75rem',
    borderRadius: '6px',
    fontWeight: 600,
    border: '1px solid #dcfce7',
    cursor: 'pointer',
    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
  } as React.CSSProperties,
};
