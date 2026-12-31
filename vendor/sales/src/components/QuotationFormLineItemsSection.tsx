import React from 'react';
import { Button, Input, Select, ImageThumbnailWithZoom } from '@geeksman/core-ui';
import { Plus, Trash2 } from 'lucide-react';
import type { QuotationLineItem } from './QuotationFormPage.types';
import { quotationFormStyles as s } from './QuotationFormPage.styles';

interface QuotationFormLineItemsSectionProps {
  variant: 'desktop' | 'mobile';
  isView: boolean;
  lines: QuotationLineItem[];
  variants: any[];
  handleAddRow: () => void;
  handleRemoveRow: (idx: number) => void;
  handleVariantChange: (idx: number, variantIdVal: string) => void;
  handleQuantityChange: (idx: number, val: number) => void;
  handleUnitPriceChange: (idx: number, val: number) => void;
  onViewVariant?: (variantId: string) => void;
}

const getLineDisplayMeta = (line: QuotationLineItem, idx: number, variants: any[]) => {
  const variantObj = variants.find(v => String(v.id) === String(line.variant_id));
  let snap: any = {};
  if (line.product_snapshot_json && typeof line.product_snapshot_json === 'object') {
    snap = line.product_snapshot_json;
  } else if (typeof line.product_snapshot_json === 'string') {
    try { snap = JSON.parse(line.product_snapshot_json); } catch {}
  }
  const imageUrl =
    line.image_url ||
    snap?.image_path ||
    (Array.isArray(snap?.image_paths) && snap.image_paths[0]) ||
    variantObj?.image_path ||
    (Array.isArray(variantObj?.image_paths) && variantObj.image_paths[0]) ||
    variantObj?.image_url ||
    '';
  const displayName =
    line.product_name ||
    variantObj?.name ||
    snap?.name ||
    snap?.product_name ||
    (line.variant_id ? `Product #${line.variant_id}` : `Item #${idx + 1}`);
  const lineTotal = Number(line.quantity) * Number(line.unit_price);
  const options = [
    { value: '', label: '-- Choose Product --' },
    ...(line.variant_id && !variants.some(v => String(v.id) === String(line.variant_id))
      ? [{
          value: String(line.variant_id),
          label: line.product_name
            ? (line.sku ? `${line.product_name} (${line.sku})` : line.product_name)
            : `Product #${line.variant_id}`,
        }]
      : []),
    ...variants.map(v => ({
      value: String(v.id),
      label: v.sku_code ? `${v.name} (${v.sku_code})` : v.name,
    })),
  ];
  return { imageUrl, displayName, lineTotal, options };
};

export const QuotationFormLineItemsSection: React.FC<QuotationFormLineItemsSectionProps> = ({
  variant,
  isView,
  lines,
  variants,
  handleAddRow,
  handleRemoveRow,
  handleVariantChange,
  handleQuantityChange,
  handleUnitPriceChange,
  onViewVariant,
}) => {
  if (variant === 'mobile') {
    return (
      <div style={s.mobileCard}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ fontSize: '0.9rem', fontWeight: 700, margin: 0, color: '#0f172a' }}>
            Line Items ({lines.length})
          </h3>
          {!isView && (
            <Button type="button" variant="secondary" onClick={handleAddRow} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.75rem', padding: '0.3rem 0.6rem' }}>
              <Plus size={13} /> Add Item
            </Button>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {lines.map((line, idx) => {
            const { imageUrl, displayName, lineTotal, options } = getLineDisplayMeta(line, idx, variants);
            return (
              <div key={line.id || line.variant_id || idx} style={{ border: '1px solid #e2e8f0', borderRadius: '8px', padding: '0.75rem', backgroundColor: '#f8fafc', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#64748b' }}>Item #{idx + 1}</span>
                  {!isView && (
                    <button type="button" onClick={() => handleRemoveRow(idx)} style={{ background: 'none', border: 'none', color: '#ef4444', cursor: 'pointer', padding: '2px' }}>
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <div
                    onClick={(e) => {
                      if (line.variant_id && onViewVariant) {
                        e.stopPropagation();
                        onViewVariant(line.variant_id);
                      }
                    }}
                    title={line.variant_id ? `View Variant #${line.variant_id}` : undefined}
                    style={{ cursor: line.variant_id ? 'pointer' : 'default', flexShrink: 0 }}
                  >
                    <ImageThumbnailWithZoom src={imageUrl} alt={displayName} size={38} zoomSize={180} rounded={8} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <Select value={line.variant_id} onChange={(val) => handleVariantChange(idx, String(val))} disabled={isView} placeholder="Select Product..." options={options} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '2px' }}>Quantity</label>
                    <Input type="number" min={1} value={line.quantity} onChange={(e) => handleQuantityChange(idx, Number(e.target.value))} disabled={isView} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.72rem', color: '#64748b', display: 'block', marginBottom: '2px' }}>Price (₹)</label>
                    <Input type="number" min={0} step="0.01" value={line.unit_price} onChange={(e) => handleUnitPriceChange(idx, Number(e.target.value))} disabled={isView} />
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 700, color: '#0f172a', paddingTop: '0.25rem', borderTop: '1px dashed #e2e8f0' }}>
                  <span>Line Total:</span>
                  <span>₹ {lineTotal.toFixed(2)}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={s.desktopCard}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.6rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <span>📦</span>
          <span>Items & Pricing</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#64748b' }}>({lines.length} items)</span>
        </h3>
        {!isView && (
          <Button type="button" variant="secondary" onClick={handleAddRow} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', padding: '0.35rem 0.75rem' }}>
            <Plus size={14} /> Add Line Item
          </Button>
        )}
      </div>

      <div style={{ overflowX: 'auto', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#475569', fontWeight: 700 }}>
              <th style={{ padding: '0.65rem 0.85rem', width: '40px' }}>#</th>
              <th style={{ padding: '0.65rem 0.85rem', minWidth: '240px' }}>Product / Item</th>
              <th style={{ padding: '0.65rem 0.85rem', width: '110px' }}>Quantity</th>
              <th style={{ padding: '0.65rem 0.85rem', width: '130px' }}>Unit Price (₹)</th>
              <th style={{ padding: '0.65rem 0.85rem', width: '130px', textAlign: 'right' }}>Total (₹)</th>
              {!isView && <th style={{ padding: '0.65rem 0.85rem', width: '60px', textAlign: 'center' }}></th>}
            </tr>
          </thead>
          <tbody>
            {lines.map((line, idx) => {
              const { imageUrl, displayName, lineTotal, options } = getLineDisplayMeta(line, idx, variants);
              return (
                <tr key={line.id || line.variant_id || idx} style={{ borderBottom: '1px solid #f1f5f9' }}>
                  <td style={{ padding: '0.65rem 0.85rem', color: '#94a3b8', fontWeight: 600 }}>{idx + 1}</td>
                  <td style={{ padding: '0.65rem 0.85rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div
                        onClick={(e) => {
                          if (line.variant_id && onViewVariant) {
                            e.stopPropagation();
                            onViewVariant(line.variant_id);
                          }
                        }}
                        title={line.variant_id ? `View Variant #${line.variant_id}` : undefined}
                        style={{ cursor: line.variant_id ? 'pointer' : 'default', flexShrink: 0 }}
                      >
                        <ImageThumbnailWithZoom src={imageUrl} alt={displayName} size={38} zoomSize={220} rounded={8} />
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <Select value={line.variant_id} onChange={(val) => handleVariantChange(idx, String(val))} disabled={isView} placeholder="Select Product / Variant..." options={options} />
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '0.65rem 0.85rem' }}>
                    <Input type="number" min={1} value={line.quantity} onChange={(e) => handleQuantityChange(idx, Number(e.target.value))} disabled={isView} />
                  </td>
                  <td style={{ padding: '0.65rem 0.85rem' }}>
                    <Input type="number" min={0} step="0.01" value={line.unit_price} onChange={(e) => handleUnitPriceChange(idx, Number(e.target.value))} disabled={isView} />
                  </td>
                  <td style={{ padding: '0.65rem 0.85rem', textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>
                    ₹ {lineTotal.toFixed(2)}
                  </td>
                  {!isView && (
                    <td style={{ padding: '0.65rem 0.85rem', textAlign: 'center' }}>
                      <button type="button" onClick={() => handleRemoveRow(idx)} style={{ border: 'none', background: 'transparent', color: '#ef4444', cursor: 'pointer', padding: '4px', borderRadius: '4px' }} title="Remove Line Item">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
