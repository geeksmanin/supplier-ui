import React from 'react';
import { InventoryOrderStatus } from './InventoryOrderList.types';

export const statusLabel = (status: InventoryOrderStatus): string => {
  if (status === 'pending_approval') return 'Pending Approval';
  if (status === 'approved') return 'Approved';
  if (status === 'cancelled') return 'Cancelled';
  return status;
};

export const statusBadgeStyle = (status: InventoryOrderStatus): React.CSSProperties => {
  if (status === 'approved') {
    return {
      backgroundColor: 'var(--color-success-bg, #dcfce7)',
      color: 'var(--color-success, #16a34a)',
    };
  }
  if (status === 'cancelled') {
    return {
      backgroundColor: 'var(--color-danger-bg, #fee2e2)',
      color: 'var(--color-danger, #dc2626)',
    };
  }
  if (status === 'pending_approval') {
    return {
      backgroundColor: 'var(--color-warning-bg, #fef9c3)',
      color: 'var(--color-warning, #ca8a04)',
    };
  }
  return {
    backgroundColor: 'var(--color-bg-subtle, #f1f5f9)',
    color: 'var(--color-text-secondary, #475569)',
  };
};

export const getSidebarStyles = (isDesktop: boolean): React.CSSProperties => ({
  position: 'fixed',
  top: 0,
  right: 0,
  width: isDesktop ? '620px' : '100%',
  height: '100vh',
  backgroundColor: 'var(--color-surface, #ffffff)',
  boxShadow: '-4px 0 15px rgba(0, 0, 0, 0.1)',
  zIndex: 1000,
  display: 'flex',
  flexDirection: 'column',
  borderLeft: '1px solid var(--color-border, #e5e7eb)',
  animation: 'slideInRight 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
});

export const orderMobileStyles = {
  container: {
    padding: '1rem',
    fontFamily: 'Inter, system-ui, sans-serif',
    minHeight: '80vh',
    position: 'relative',
  } as React.CSSProperties,
  headerRow: {
    marginBottom: '1rem',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as React.CSSProperties,
  title: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--color-text-primary, #0f172a)',
    margin: 0,
  } as React.CSSProperties,
  subtitle: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted, #64748b)',
  } as React.CSSProperties,
  filterBtn: {
    padding: '6px 12px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-surface, #ffffff)',
    border: '1px solid var(--color-border, #cbd5e1)',
    color: 'var(--color-text-secondary, #334155)',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
  } as React.CSSProperties,
  emptyState: {
    textAlign: 'center',
    padding: '3rem',
    color: 'var(--color-text-muted, #64748b)',
    fontSize: '0.9rem',
  } as React.CSSProperties,
  listCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.75rem',
  } as React.CSSProperties,
  card: {
    backgroundColor: 'var(--color-surface, #ffffff)',
    borderRadius: '12px',
    border: '1px solid var(--color-border, #e2e8f0)',
    padding: '1rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.02)',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    transition: 'background-color 2s cubic-bezier(0.25, 1, 0.5, 1)',
  } as React.CSSProperties,
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  } as React.CSSProperties,
  orderLinkBtn: {
    background: 'none',
    border: 'none',
    padding: 0,
    color: 'var(--color-primary, #4f46e5)',
    fontWeight: 700,
    fontSize: '0.95rem',
    cursor: 'pointer',
    textAlign: 'left',
    textDecoration: 'underline',
    textUnderlineOffset: '2px',
  } as React.CSSProperties,
  badgeBase: {
    padding: '2px 8px',
    borderRadius: '12px',
    fontWeight: 600,
    fontSize: '0.7rem',
    textTransform: 'uppercase',
  } as React.CSSProperties,
  cardMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '0.25rem',
    fontSize: '0.8rem',
    color: 'var(--color-text-secondary, #475569)',
  } as React.CSSProperties,
  cardTime: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted, #64748b)',
  } as React.CSSProperties,
  fab: {
    position: 'fixed',
    bottom: '80px',
    right: '20px',
    width: '44px',
    height: '44px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary, #3b82f6)',
    color: 'var(--color-on-primary, #ffffff)',
    border: 'none',
    boxShadow: '0 4px 10px rgba(59, 130, 246, 0.4)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    zIndex: 9999,
  } as React.CSSProperties,
  backdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
    backdropFilter: 'blur(2px)',
    zIndex: 99999,
  } as React.CSSProperties,
  sheet: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'var(--color-surface, #ffffff)',
    borderTopLeftRadius: '20px',
    borderTopRightRadius: '20px',
    padding: '1.5rem',
    zIndex: 100000,
    boxShadow: '0 -4px 16px rgba(0,0,0,0.1)',
    animation: 'slideUp 0.25s cubic-bezier(0.25, 1, 0.5, 1)',
  } as React.CSSProperties,
  sheetHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '1.25rem',
  } as React.CSSProperties,
  sheetTitle: {
    fontWeight: 700,
    fontSize: '1rem',
    color: 'var(--color-text-primary, #1e293b)',
  } as React.CSSProperties,
  closeIconBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.25rem',
    color: 'var(--color-text-muted, #64748b)',
    cursor: 'pointer',
  } as React.CSSProperties,
  fieldLabel: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 600,
    color: 'var(--color-text-secondary, #475569)',
    marginBottom: '0.375rem',
  } as React.CSSProperties,
  sidebarBackdrop: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    backdropFilter: 'blur(4px)',
    zIndex: 999,
  } as React.CSSProperties,
  skeletonCard: {
    height: '92px',
    borderRadius: '12px',
    backgroundColor: 'var(--color-bg-subtle, #f1f5f9)',
    border: '1px solid var(--color-border, #e2e8f0)',
  } as React.CSSProperties,
};
