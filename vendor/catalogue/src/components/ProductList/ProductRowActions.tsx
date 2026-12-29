import React, { useState, useRef, useEffect } from 'react';
import { MoreVertical, Eye, Edit, Trash2 } from 'lucide-react';
import type { Product } from './ProductList.types';

interface ProductRowActionsProps {
  product: Product;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export const ProductRowActions: React.FC<ProductRowActionsProps> = ({
  onView,
  onEdit,
  onDelete,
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
            minWidth: '150px',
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
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#059669', textAlign: 'left' }}
          >
            <Eye size={14} /> View Product
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); onEdit(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#2563eb', textAlign: 'left' }}
          >
            <Edit size={14} /> Edit Product
          </button>
          <button
            type="button"
            onClick={() => { setOpen(false); onDelete(); }}
            style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', border: 'none', background: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem', color: '#ef4444', textAlign: 'left' }}
          >
            <Trash2 size={14} /> Delete
          </button>
        </div>
      )}
    </div>
  );
};
