import React from 'react';
import type { LineItemForm } from './InventoryOrderFormPage.types';

const thStyle: React.CSSProperties = {
  textAlign: 'left',
  padding: '0.65rem 0.75rem',
  fontSize: '0.75rem',
  fontWeight: 700,
  color: '#475569',
  borderBottom: '1px solid #e2e8f0',
  backgroundColor: '#f8fafc',
};

const tdStyle: React.CSSProperties = {
  padding: '0.7rem 0.75rem',
  fontSize: '0.82rem',
  color: '#1e293b',
  borderBottom: '1px solid #f1f5f9',
  verticalAlign: 'middle',
};

interface Props {
  lineItems: LineItemForm[];
  removeLineItem: (idx: number) => void;
  variant: 'desktop' | 'mobile';
}

export const InventoryOrderLineItems: React.FC<Props> = ({ lineItems, removeLineItem, variant }) => {
  if (variant === 'mobile') {
    return (
      <div style={{ marginBottom: '0.5rem' }}>
        <h3 style={{ fontSize: '0.9rem', fontWeight: 700, borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem', marginBottom: '1rem', color: '#1e293b' }}>
          Order Line Items ({lineItems.length})
        </h3>
        {lineItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '1.5rem 0', color: '#64748b', fontSize: '0.8rem' }}>
            No items added yet.
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {lineItems.map((item, idx) => (
              <div
                key={item.key}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  padding: '0.65rem 0.85rem',
                  backgroundColor: '#f8fafc',
                }}
              >
                <div style={{ textAlign: 'left', minWidth: 0, paddingRight: '0.5rem' }}>
                  <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0f172a' }}>
                    {idx + 1}. {item.variant_name || item.sku_code}
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.15rem', fontSize: '0.7rem', color: '#475569' }}>
                    <span>
                      Qty: <strong>{item.quantity}</strong>
                      {item.packaging_name && item.pack_count ? ` (${item.pack_count} × ${item.packaging_name})` : ''}
                    </span>
                    {item.batch_name && <span>Batch: <strong>{item.batch_name}</strong></span>}
                    <span>Loc: <strong>{item.location_name}</strong></span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeLineItem(idx)}
                  style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', padding: '4px', flexShrink: 0 }}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        marginTop: '1.25rem',
        padding: '1.25rem',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        backgroundColor: '#fff',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        minHeight: 200,
      }}
    >
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
        Order Line Items ({lineItems.length})
      </div>
      {lineItems.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem 0', color: '#64748b', fontSize: '0.85rem' }}>
          No items added to this order yet. Use the form above to add items.
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>#</th>
                <th style={thStyle}>Variant / SKU</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Qty</th>
                <th style={thStyle}>Batch</th>
                <th style={thStyle}>Location</th>
                <th style={{ ...thStyle, textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {lineItems.map((item, idx) => (
                <tr key={item.key}>
                  <td style={tdStyle}>{idx + 1}</td>
                  <td style={tdStyle}>
                    <div style={{ fontWeight: 700, color: '#0f172a' }}>{item.variant_name || item.sku_code}</div>
                    <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 2 }}>{item.sku_code}</div>
                  </td>
                  <td style={{ ...tdStyle, textAlign: 'right', fontWeight: 700, color: '#2563eb' }}>
                    {item.quantity.toLocaleString()}
                    {item.packaging_name && item.pack_count ? ` (${item.pack_count} × ${item.packaging_name})` : ''}
                  </td>
                  <td style={tdStyle}>{item.batch_name || '—'}</td>
                  <td style={tdStyle}>{item.location_name}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>
                    <button
                      type="button"
                      onClick={() => removeLineItem(idx)}
                      style={{ background: 'none', border: 'none', color: '#dc2626', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', padding: '4px 8px' }}
                    >
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
