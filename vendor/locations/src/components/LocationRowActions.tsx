import React, { useState, useRef, useEffect } from 'react';
import { MoreVerticalIcon, ViewIcon, FileTextIcon, PlusIcon, EditIcon, DeleteIcon } from '@geeksman/core-ui';

interface LocationRowActionsProps {
  row: any;
  onNavigate?: (path: string) => void;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: any) => void;
  onDelete: (id: string) => void;
}

export const LocationRowActions: React.FC<LocationRowActionsProps> = ({
  row,
  onNavigate,
  onOpenCreate,
  onOpenEdit,
  onDelete,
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
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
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
            minWidth: '150px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.15)',
            padding: '4px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
          }}
        >
          <button type="button" onClick={() => { setOpen(false); onNavigate?.(`/locations/${row.id}/360`); }} style={itemStyle}>
            <ViewIcon size={14} /> <span>360° View</span>
          </button>
          <button type="button" onClick={() => { setOpen(false); onNavigate?.(`/locations/${row.id}/360?tab=ledger`); }} style={itemStyle}>
            <FileTextIcon size={14} /> <span>Stock Ledger</span>
          </button>
          <button type="button" onClick={() => { setOpen(false); onOpenCreate(row.id); }} style={itemStyle}>
            <PlusIcon size={14} /> <span>Add Child</span>
          </button>
          <button type="button" onClick={() => { setOpen(false); onOpenEdit(row); }} style={itemStyle}>
            <EditIcon size={14} /> <span>Edit</span>
          </button>
          <button type="button" onClick={() => { setOpen(false); onDelete(row.id); }} style={{ ...itemStyle, color: '#EF4444' }}>
            <DeleteIcon size={14} /> <span>Delete</span>
          </button>
        </div>
      )}
    </div>
  );
};

const itemStyle: React.CSSProperties = {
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
