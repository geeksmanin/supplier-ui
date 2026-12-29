import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Eye, Edit, Trash2, Lock, Unlock, MessageSquare } from 'lucide-react';

interface SalesOrderRowActionsProps {
  row: any;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenHoldModal: (row: any) => void;
  onReleaseHold: (id: any) => void;
  onOpenChat?: (row: any) => void;
}

export const SalesOrderRowActions: React.FC<SalesOrderRowActionsProps> = ({
  row,
  onView,
  onEdit,
  onDelete,
  onOpenHoldModal,
  onReleaseHold,
  onOpenChat,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  return (
    <div ref={menuRef} style={{ position: 'relative', display: 'inline-block' }} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        title="Actions"
        onClick={() => setOpen((prev) => !prev)}
        style={{
          border: '1px solid #e2e8f0',
          backgroundColor: '#f8fafc',
          color: '#475569',
          padding: '0.35rem',
          borderRadius: '6px',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: '100%',
            marginTop: '4px',
            minWidth: '165px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.12)',
            zIndex: 50,
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button
            type="button"
            onClick={() => { setOpen(false); onView(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#1e293b', textAlign: 'left' }}
          >
            <Eye size={14} /> View Sales Order
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); onEdit(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#475569', textAlign: 'left' }}
          >
            <Edit size={14} /> Edit Sales Order
          </button>
          {row.status === 'ON_HOLD' ? (
            <button
              type="button"
              onClick={() => { setOpen(false); onReleaseHold(row.id); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#047857', textAlign: 'left' }}
            >
              <Unlock size={14} /> Release Hold
            </button>
          ) : (row.status === 'NEW' || row.status === 'PROCESSING') ? (
            <button
              type="button"
              onClick={() => { setOpen(false); onOpenHoldModal(row); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#b45309', textAlign: 'left' }}
            >
              <Lock size={14} /> Put on Hold
            </button>
          ) : null}
          {onOpenChat && (
            <button
              type="button"
              onClick={() => { setOpen(false); onOpenChat(row); }}
              style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#2563eb', textAlign: 'left' }}
            >
              <MessageSquare size={14} /> Chat &amp; Attachments
            </button>
          )}
          <button
            type="button"
            onClick={() => { setOpen(false); onDelete(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#dc2626', textAlign: 'left' }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
};
