import React from 'react';
import { Button } from '@geeksman/core-ui';
import {
  formatNullableString,
  resolveGRNItemPackagingDisplay,
} from './GRNListTypes';
import { GRNItemPackagingQty } from './GRNItemPackagingQty';
import type { GRNItemsPageMobileProps } from './GRNItemsPage.types';

export const GRNItemsListMobile: React.FC<{ p: GRNItemsPageMobileProps }> = ({ p }) => (
    <div style={{
      padding: '1rem', border: '1px solid #e2e8f0', borderRadius: 12,
      backgroundColor: '#fff', display: 'flex', flexDirection: 'column', gap: '0.75rem',
      marginBottom: '1rem'
    }}>
      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#1e293b' }}>
        Receipt items ({p.grn.items?.length || 0})
      </div>
      {p.grn.items && p.grn.items.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {p.grn.items.map((item) => {
            const packaging = resolveGRNItemPackagingDisplay(item);
            return (
              <div
                key={item.id}
                style={{
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  padding: '0.75rem',
                  backgroundColor: '#f8fafc'
                }}
              >
                <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', marginBottom: '0.35rem' }}>
                  {p.resolveVariantName(item.variant_id)}
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.35rem 0.75rem', fontSize: '0.75rem', color: '#475569' }}>
                  <div><strong>SKU:</strong> {formatNullableString(item.sku_code) || '—'}</div>
                  <div style={{ textAlign: 'right' }}>
                    <GRNItemPackagingQty display={packaging} compact align="right" />
                  </div>
                  <div><strong>Batch:</strong> {p.resolveBatchName(item.variant_id, item.batch_id)}</div>
                  <div><strong>Loc:</strong> {p.resolveLocLabel(item.target_location_id || item.qc_location_id)}</div>
                  {item.qc_type === p.QC_TYPE_FAIL && (
                    <div style={{ gridColumn: 'span 2', color: '#dc2626' }}>
                      <strong>Quarantine Loc:</strong> {formatNullableString((item as any).quarantine_location_id) ? p.resolveLocLabel(String((item as any).quarantine_location_id)) : '—'}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                  <span style={{
                    fontSize: '0.65rem', padding: '2px 8px', borderRadius: 999, fontWeight: 600,
                    backgroundColor: item.qc_type === p.QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                    color: item.qc_type === p.QC_TYPE_PASS ? '#16a34a' : '#dc2626'
                  }}>
                    {item.qc_type}
                  </span>
                  {p.isDraft && (
                    <Button
                      variant="secondary"
                      onClick={() => p.handleRemoveItem(item.id)}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#fee2e2',
                        color: '#dc2626',
                        border: '1px solid #fca5a5',
                        fontSize: '0.7rem',
                        borderRadius: '6px'
                      }}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{
          padding: '1.25rem', border: '1px dashed #cbd5e1', borderRadius: 8,
          color: '#94a3b8', fontSize: '0.8rem', textAlign: 'center'
        }}>
          No items added yet.
        </div>
      )}
    </div>

);
