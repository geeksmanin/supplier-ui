import React, { useState, useRef, useEffect } from 'react';
import { MoreVerticalIcon, ViewIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';
import { MessageSquare } from 'lucide-react';
import { SalesOrder } from './SalesOrderList';

interface SalesOrderRowActionsProps {
  row: SalesOrder;
  onNavigate: (path: string) => void;
  onOpenHoldModal: (order: SalesOrder) => void;
  onReleaseHold: (orderId: number) => void;
  onOpenChat?: (order: SalesOrder) => void;
  handleDeleteRow: (id: number) => void;
}

export const SalesOrderRowActions: React.FC<SalesOrderRowActionsProps> = ({
  row,
  onNavigate,
  onOpenHoldModal,
  onReleaseHold,
  onOpenChat,
  handleDeleteRow,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  return (
    <div ref={menuRef} style={{ position: 'relative', display: 'inline-flex', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Actions"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '30px',
          height: '30px',
          borderRadius: '6px',
          border: '1px solid #e2e8f0',
          backgroundColor: '#ffffff',
          color: '#475569',
          cursor: 'pointer',
        }}
      >
        <MoreVerticalIcon size={15} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '34px',
            zIndex: 50,
            minWidth: '160px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          {row.status === 'ON_HOLD' ? (
            <button type="button" onClick={() => { setOpen(false); onReleaseHold(row.id); }} style={{ ...menuItemStyle, color: '#047857' }}>
              <span>Release Hold</span>
            </button>
          ) : row.status === 'NEW' || row.status === 'PROCESSING' ? (
            <button type="button" onClick={() => { setOpen(false); onOpenHoldModal(row); }} style={{ ...menuItemStyle, color: '#b45309' }}>
              <span>Put on Hold</span>
            </button>
          ) : null}

          <button type="button" onClick={() => { setOpen(false); onNavigate(`/sales-orders/${row.id}${window.location.search}`); }} style={menuItemStyle}>
            <ViewIcon size={14} /> <span>View Order</span>
          </button>

          <button type="button" onClick={() => { setOpen(false); onNavigate(`/sales-orders/${row.id}/edit${window.location.search}`); }} style={menuItemStyle}>
            <EditIcon size={14} /> <span>Edit Order</span>
          </button>

          {onOpenChat && (
            <button type="button" onClick={() => { setOpen(false); onOpenChat(row); }} style={{ ...menuItemStyle, color: '#2563eb' }}>
              <MessageSquare size={14} /> <span>Chat &amp; Files</span>
            </button>
          )}

          <button type="button" onClick={() => { setOpen(false); handleDeleteRow(row.id); }} style={{ ...menuItemStyle, color: '#dc2626' }}>
            <DeleteIcon size={14} /> <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  width: '100%',
  padding: '6px 10px',
  border: 'none',
  background: 'transparent',
  borderRadius: '6px',
  fontSize: '0.8rem',
  fontWeight: 600,
  color: '#334155',
  cursor: 'pointer',
  textAlign: 'left',
};
