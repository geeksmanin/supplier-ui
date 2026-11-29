import React from 'react';
import {
  GRNItem,
  NullableInt,
  QC_TYPE_PASS,
  formatNullableStringLocal,
  resolveGRNItemPackagingDisplay,
} from './GRNListTypes';
import { GRNItemPackagingQty } from './GRNItemPackagingQty';

export interface GRNReceiptItemsListProps {
  items?: GRNItem[];
  resolveVariantName: (vId: string) => string;
  resolveBatchName: (vId: string, bId: NullableInt) => string;
  resolveLocLabel: (locId: string) => string;
}

export const GRNReceiptItemsListMobile: React.FC<GRNReceiptItemsListProps> = ({
  items,
  resolveVariantName,
  resolveBatchName,
  resolveLocLabel,
}) => {
  return (
    <div>
      <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155', marginBottom: '0.75rem' }}>
        Receipt Items ({items?.length || 0})
      </div>
      {items && items.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {items.map(item => {
            const packaging = resolveGRNItemPackagingDisplay(item);
            return (
            <div key={item.id} style={{ padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', display: 'flex', flexDirection: 'column', gap: '0.35rem', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1e293b' }}>
                  {resolveVariantName(item.variant_id)}
                </span>
                <span style={{
                  fontSize: '0.75rem',
                  padding: '1px 6px',
                  borderRadius: '4px',
                  backgroundColor: item.qc_type === QC_TYPE_PASS ? '#dcfce7' : '#fee2e2',
                  color: item.qc_type === QC_TYPE_PASS ? '#16a34a' : '#dc2626',
                  fontWeight: 500
                }}>{item.qc_type}</span>
              </div>
              <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                {formatNullableStringLocal(item.sku_code) && (
                  <div><strong>SKU:</strong> {formatNullableStringLocal(item.sku_code)}</div>
                )}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem' }}>
                  <strong>Pack Qty:</strong>
                  <GRNItemPackagingQty display={packaging} compact align="left" />
                </div>
                <div><strong>Batch:</strong> {resolveBatchName(item.variant_id, item.batch_id)}</div>
                <div><strong>Location:</strong> {resolveLocLabel(item.target_location_id || item.qc_location_id)}</div>
                {formatNullableStringLocal(item.barcode) && <div><strong>Barcode:</strong> {formatNullableStringLocal(item.barcode)}</div>}
                {formatNullableStringLocal(item.comments) && <div style={{ marginTop: '0.15rem', fontStyle: 'italic' }}>"{formatNullableStringLocal(item.comments)}"</div>}
              </div>
            </div>
          );
          })}
        </div>
      ) : (
        <div style={{ padding: '1.5rem', border: '1px dashed #cbd5e1', borderRadius: '8px', color: '#94a3b8', fontSize: '0.85rem', textAlign: 'center' }}>
          No items added to this GRN yet.
        </div>
      )}
    </div>
  );
};
