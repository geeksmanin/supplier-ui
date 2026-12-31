import React, { useState } from 'react';
import { MoreVertical } from 'lucide-react';

interface LocationTreeRowActionsProps {
  row: any;
  onNavigate: (path: string) => void;
  onOpenCreate: (parentId?: string) => void;
  onOpenEdit: (item: any) => void;
  onDelete: (id: string) => void;
}

export const LocationTreeRowActions: React.FC<LocationTreeRowActionsProps> = ({
  row,
  onNavigate,
  onOpenCreate,
  onOpenEdit,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div style={{ position: 'relative', display: 'inline-flex', justifyContent: 'center' }} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        style={{ backgroundColor: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '6px', padding: '4px 6px', cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}
        title="Actions"
      >
        <MoreVertical size={16} />
      </button>
      {open && (
        <div style={{ position: 'absolute', top: '100%', right: 0, marginTop: '4px', backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', zIndex: 50, minWidth: '150px', padding: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <button type="button" onClick={() => { setOpen(false); onNavigate(`/locations/${row.id}/360`); }} style={{ padding: '6px 10px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', borderRadius: '6px' }}>360° View</button>
          <button type="button" onClick={() => { setOpen(false); onNavigate(`/locations/${row.id}/360?tab=ledger`); }} style={{ padding: '6px 10px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', borderRadius: '6px' }}>Ledger</button>
          <button type="button" onClick={() => { setOpen(false); onOpenCreate(row.id); }} style={{ padding: '6px 10px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', borderRadius: '6px' }}>+ Add Child</button>
          <button type="button" onClick={() => { setOpen(false); onOpenEdit(row); }} style={{ padding: '6px 10px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', borderRadius: '6px' }}>Edit</button>
          <button type="button" onClick={() => { setOpen(false); onDelete(row.id); }} style={{ padding: '6px 10px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.8rem', color: '#dc2626', borderRadius: '6px' }}>Delete</button>
        </div>
      )}
    </div>
  );
};
