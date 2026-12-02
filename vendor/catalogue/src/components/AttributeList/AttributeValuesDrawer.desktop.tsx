import React from 'react';
import { Button } from '@geeksman/core-ui';
import { AttributeValuesViewProps } from './AttributeValuesDrawer';

export const AttributeValuesDrawerDesktop: React.FC<AttributeValuesViewProps> = ({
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
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        zIndex: 1000,
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: '520px',
          backgroundColor: '#ffffff',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '-4px 0 24px rgba(0,0,0,0.12)',
        }}
      >
        <div
          style={{
            padding: '1.25rem 1.5rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
              {attributeName} — Values
            </h3>
            <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.8rem', color: '#64748b' }}>
              {total.toLocaleString()} total values
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              border: '1px solid #e2e8f0',
              background: '#f8fafc',
              borderRadius: '8px',
              padding: '0.35rem 0.7rem',
              cursor: 'pointer',
              fontWeight: 600,
              color: '#475569',
            }}
          >
            Close
          </button>
        </div>

        <div style={{ padding: '1rem 1.5rem', borderBottom: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <input
            type="text"
            placeholder={`Search ${attributeName} values...`}
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            style={{
              width: '100%',
              padding: '0.55rem 0.85rem',
              borderRadius: '8px',
              border: '1px solid #cbd5e1',
              fontSize: '0.85rem',
              boxSizing: 'border-box',
            }}
          />
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input
              type="text"
              placeholder="Add value (comma separated)..."
              value={newVal}
              onChange={(e) => onNewValChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAdd()}
              style={{
                flex: 1,
                padding: '0.5rem 0.75rem',
                borderRadius: '8px',
                border: '1px solid #cbd5e1',
                fontSize: '0.82rem',
              }}
            />
            <Button onClick={onAdd} style={{ backgroundColor: '#2563eb', color: '#ffffff', borderRadius: '8px', fontSize: '0.82rem' }}>
              + Add
            </Button>
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0.75rem 1.5rem' }}>
          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} style={{ height: '36px', backgroundColor: '#f1f5f9', borderRadius: '6px' }} />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#94a3b8', fontSize: '0.85rem' }}>
              No values found{search ? ` matching "${search}"` : ''}.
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
                    borderBottom: idx < items.length - 1 ? '1px solid #f1f5f9' : 'none',
                  }}
                >
                  <span style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>{val.value}</span>
                  <button
                    onClick={() => onDelete(val.id)}
                    style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600 }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div
          style={{
            padding: '0.85rem 1.5rem',
            borderTop: '1px solid #e2e8f0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#f8fafc',
          }}
        >
          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>
            Showing {startIdx}–{endIdx} of {total.toLocaleString()}
          </span>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <Button disabled={page <= 1} onClick={onPrevPage} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
              Prev
            </Button>
            <span style={{ fontSize: '0.8rem', color: '#334155', fontWeight: 600 }}>
              {page} / {totalPages}
            </span>
            <Button disabled={page >= totalPages} onClick={onNextPage} style={{ fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
