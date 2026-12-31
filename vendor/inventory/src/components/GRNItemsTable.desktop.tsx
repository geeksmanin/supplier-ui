import React from 'react';
import { Button } from '@geeksman/core-ui';
import {
  formatNullableString,
  resolveGRNItemPackagingDisplay,
} from './GRNListTypes';
import { GRNItemPackagingQty } from './GRNItemPackagingQty';
import type { GRNItemsPageDesktopProps } from './GRNItemsPage.types';

  const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '0.65rem 0.75rem',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
    backgroundColor: '#f8fafc'
  };
  const tdStyle: React.CSSProperties = {
    padding: '0.75rem',
    fontSize: '0.8rem',
    color: '#334155',
    borderBottom: '1px solid #f1f5f9',
    verticalAlign: 'middle'
  };


export const GRNItemsTableDesktop: React.FC<{ p: GRNItemsPageDesktopProps }> = ({ p }) => (
    <div style={{
      padding: '1.25rem', border: '1px solid #e2e8f0', borderRadius: 12,
      backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '0.75rem',
      minHeight: 280
    }}>
      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#1e293b' }}>
        Receipt items ({p.grn.items?.length || 0})
      </div>
      {p.grn.items && p.grn.items.length > 0 ? (
        <div style={{ overflowX: 'auto', border: '1px solid #e2e8f0', borderRadius: 10 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 640 }}>
            <thead>
              <tr>
                <th style={thStyle}>Variant</th>
                <th style={thStyle}>SKU</th>
                <th style={{ ...thStyle, textAlign: 'right' }}>Pack Qty</th>
                <th style={thStyle}>Batch</th>
                <th style={thStyle}>Location</th>
                <th style={thStyle}>QC</th>
                <th style={thStyle}>Quarantine Loc</th>
                <th style={thStyle}>Barcode</th>
                <th style={thStyle}>Comments</th>
                {p.isDraft && <th style={thStyle}>Actions</th>}
              </tr>
            </thead>
            <tbody>
              {p.grn.items.map(item => {
                const packaging = resolveGRNItemPackagingDisplay(item);
                return (
                <tr key={item.id}>
                  <td style={{ ...tdStyle, fontWeight: 600, color: '#1e293b' }}>
                    {p.resolveVariantName(item.variant_id)}
                  </td>
                  <td style={{ ...tdStyle, color: '#475569' }}>
                    {formatNullableString(item.sku_code) || '—'}
                  </td>
                  <td style={tdStyle}>
                    <GRNItemPackagingQty display={packaging} />
                  </td>
                  <td style={tdStyle}>{p.resolveBatchName(item.variant_id, item.batch_id)}</td>
                  <td style={tdStyle}>{p.resolveLocLabel(item.target_location_id || item.qc_location_id)}</td>
                  <td style={tdStyle}>
                    <span style={{
                      fontSize: '0.7rem', padding: '2px 8px', borderRadius: 999, fontWeight: 600,
                      backgroundColor: item.qc_type === p.QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                      color: item.qc_type === p.QC_TYPE_PASS ? '#16a34a' : '#dc2626'
                    }}>
                      {item.qc_type}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    {item.qc_type === p.QC_TYPE_FAIL ? (
                      <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.75rem' }}>
                        {formatNullableString((item as any).quarantine_location_id) ? p.resolveLocLabel(String((item as any).quarantine_location_id)) : '—'}
                      </span>
                    ) : (
                      <span style={{ color: '#94a3b8' }}>—</span>
                    )}
                  </td>
                  <td style={tdStyle}>{formatNullableString(item.barcode) || '—'}</td>
                  <td style={{ ...tdStyle, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={formatNullableString(item.comments) || undefined}
                  >
                    {formatNullableString(item.comments) || '—'}
                  </td>
                  {p.isDraft && (
                    <td style={tdStyle}>
                      <Button
                        variant="secondary"
                        onClick={() => p.handleRemoveItem(item.id)}
                        style={{
                          padding: '4px 8px',
                          backgroundColor: '#fee2e2',
                          color: '#dc2626',
                          border: '1px solid #fca5a5',
                          fontSize: '0.75rem',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        Remove
                      </Button>
                    </td>
                  )}
                </tr>
              );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{
          padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: 8,
          color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center'
        }}>
          No items added to this GRN yet.
        </div>
      )}
    </div>

);
