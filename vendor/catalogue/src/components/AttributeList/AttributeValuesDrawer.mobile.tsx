import React from 'react';
import { Button, MobileBottomBanner } from '@geeksman/core-ui';
import { AttributeValuesViewProps } from './AttributeValuesDrawer';

export const AttributeValuesDrawerMobile: React.FC<AttributeValuesViewProps> = ({
  attributeName,
  onClose,
  search,
  onSearchChange,
  newVal,
  onNewValChange,
  onAdd,
  onDelete,
  items,
  loading,
  page,
  totalPages,
  total,
  limit,
  onPrevPage,
  onNextPage,
}) => {
  const startIdx = total === 0 ? 0 : (page - 1) * limit + 1;
  const endIdx = Math.min(page * limit, total);

  return (
    <MobileBottomBanner isOpen={true} onClose={onClose} title={`${attributeName} (${total.toLocaleString()})`}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
        <input
          type="text"
          placeholder={`Search ${attributeName} values...`}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          style={{ width: '100%', padding: '0.55rem 0.85rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', boxSizing: 'border-box' }}
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <input
            type="text"
            placeholder="Add value..."
            value={newVal}
            onChange={(e) => onNewValChange(e.target.value)}
            style={{ flex: 1, padding: '0.5rem 0.75rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.82rem' }}
          />
          <Button onClick={onAdd} style={{ backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '8px', fontSize: '0.82rem' }}>
            + Add
          </Button>
        </div>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            {[1, 2, 3, 4].map((n) => (
              <div key={n} style={{ height: '36px', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', border: '1px solid #e2e8f0', borderRadius: '8px', overflow: 'hidden' }}>
            {items.map((val, idx) => (
              <div
                key={val.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.55rem 0.85rem',
                  backgroundColor: idx % 2 === 0 ? '#ffffff' : '#f8fafc',
                }}
              >
                <span style={{ fontSize: '0.85rem', color: '#1e293b' }}>{val.value}</span>
                <button onClick={() => onDelete(val.id)} style={{ border: 'none', background: 'none', color: '#ef4444', fontSize: '0.78rem', fontWeight: 600 }}>
                  Delete
                </button>
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.5rem' }}>
          <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
            {startIdx}–{endIdx} of {total.toLocaleString()}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <Button disabled={page <= 1} onClick={onPrevPage} style={{ fontSize: '0.78rem' }}>Prev</Button>
            <Button disabled={page >= totalPages} onClick={onNextPage} style={{ fontSize: '0.78rem' }}>Next</Button>
          </div>
        </div>
      </div>
    </MobileBottomBanner>
  );
};
