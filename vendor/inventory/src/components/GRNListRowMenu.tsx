import React, { useState, useEffect, useRef } from 'react';
import { Z_INDEX } from '@geeksman/core-ui';
import type { GRN } from './GRNList';

interface GRNListRowMenuProps {
  row: GRN;
  draftStatus: string;
  onAddItems: (row: GRN) => void;
  buttonSize?: number;
}

export const GRNListRowMenu: React.FC<GRNListRowMenuProps> = ({
  row,
  draftStatus,
  onAddItems,
  buttonSize = 28
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  if (row.status !== draftStatus) return null;

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <button
        type="button"
        aria-label="GRN actions"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        style={{
          width: buttonSize,
          height: buttonSize,
          borderRadius: 6,
          border: '1px solid #e2e8f0',
          background: open ? '#f1f5f9' : '#fff',
          color: '#64748b',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '1rem',
          lineHeight: 1,
          padding: 0
        }}
      >
        &#8942;
      </button>
      {open && (
        <>
          <div
            style={{ position: 'fixed', inset: 0, zIndex: Z_INDEX.DROPDOWN }}
            onClick={() => setOpen(false)}
          />
          <div
            style={{
              position: 'absolute',
              right: 0,
              top: 'calc(100% + 4px)',
              minWidth: 140,
              background: '#fff',
              border: '1px solid #e2e8f0',
              borderRadius: 8,
              boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
              zIndex: Z_INDEX.DRAWER,
              overflow: 'hidden'
            }}
          >
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
                onAddItems(row);
              }}
              style={{
                width: '100%',
                textAlign: 'left',
                padding: '0.55rem 0.75rem',
                border: 'none',
                background: 'none',
                cursor: 'pointer',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: '#1e293b'
              }}
              onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; }}
              onMouseLeave={(e) => { e.currentTarget.style.background = 'none'; }}
            >
              Add Items
            </button>
          </div>
        </>
      )}
    </div>
  );
};
