import React from 'react';
import { DecimalInput, Input, Select } from '@geeksman/core-ui';
import { Package, Plus, Edit2, Trash2 } from 'lucide-react';
import { SalesInvoiceFormData, SalesInvoiceLineItem } from '../SalesInvoiceFormPage.types';

interface SalesInvoiceMobileLinesProps {
  isView: boolean;
  isEdit: boolean;
  formData: SalesInvoiceFormData;
  updateField: <K extends keyof SalesInvoiceFormData>(field: K, value: SalesInvoiceFormData[K]) => void;
  variants: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  handleAddLine: () => void;
  handleOpenAddModal?: () => void;
  handleOpenEditModal?: (index: number) => void;
  handleRemoveLine: (index: number) => void;
  handleLineChange: (index: number, field: keyof SalesInvoiceLineItem, value: any, extraMeta?: any) => void;
}

export const SalesInvoiceMobileLinesSection: React.FC<SalesInvoiceMobileLinesProps> = ({
  isView,
  formData,
  variants,
  setVariants,
  handleAddLine,
  handleOpenAddModal,
  handleOpenEditModal,
  handleRemoveLine,
  handleLineChange,
}) => {
  const getVariantOptions = (currentVariantId?: string) => {
    const list = [...variants];
    if (currentVariantId && !list.some((v) => String(v.id) === String(currentVariantId))) {
      list.unshift({ id: currentVariantId, name: `Variant #${currentVariantId}` });
    }
    return list.map((v: any) => {
      const pName = v.product?.name || v.product_name || v.name || 'Product';
      const sku = v.sku_code || v.sku || '';
      const price = v.sale_price ?? v.price ?? v.selling_price;
      const priceStr = price ? ` • ₹${Number(price).toFixed(2)}` : '';
      return {
        value: String(v.id),
        label: `${pName} - ${v.name || 'Default'}${sku ? ` (${sku})` : ''}${priceStr}`,
        meta: v,
      };
    });
  };

  return (
    <div className="si-m-card">
      <div className="si-m-section-head" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Package size={15} color="#2563eb" />
          <span>3. Line Items ({formData.lines.length})</span>
        </div>

        {!isView && (
          <button
            type="button"
            onClick={handleOpenAddModal || handleAddLine}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.35rem 0.65rem',
              borderRadius: '8px',
              backgroundColor: '#2563eb',
              border: 'none',
              color: '#ffffff',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Plus size={13} />
            <span>+ Add Item</span>
          </button>
        )}
      </div>

      {formData.lines.map((line: SalesInvoiceLineItem, idx: number) => {
        const currentVariantOpts = getVariantOptions(line.variant_id);
        return (
          <div
            key={line.id || line.variant_id || `m_line_${line.sku || idx}`}
            className="si-m-subcard"
            style={{ position: 'relative', zIndex: formData.lines.length - idx + 10 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
                Item #{idx + 1}
              </span>
              {!isView && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  {handleOpenEditModal && (
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(idx)}
                      style={{
                        border: 'none',
                        background: 'none',
                        color: '#2563eb',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '2px',
                        fontSize: '0.7rem',
                        fontWeight: 600,
                      }}
                    >
                      <Edit2 size={13} />
                      <span>Edit</span>
                    </button>
                  )}
                  {formData.lines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveLine(idx)}
                      style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }}
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="si-m-label">Product / Variant *</label>
              <Select
                dropdownStyle={{ zIndex: 99999 }}
                options={currentVariantOpts}
                value={line.variant_id || ''}
                disabled={isView}
                onChange={(val, opt: any) => {
                  const found =
                    opt?.meta ||
                    currentVariantOpts.find((o) => o.value === String(val))?.meta ||
                    variants.find((v: any) => String(v.id) === String(val));
                  if (found && setVariants) {
                    setVariants((prev) =>
                      prev.some((x) => String(x.id) === String(found.id)) ? prev : [...prev, found]
                    );
                  }
                  handleLineChange(idx, 'variant_id', String(val), found);
                }}
                placeholder="Search product or SKU..."
                async={{
                  url: '/catalogue/variants',
                  searchParam: 'search',
                  params: { limit: 50 },
                  debounceMs: 250,
                  minSearchLength: 0,
                  transform: (res: any) => {
                    const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
                    if (setVariants) {
                      setVariants((prev) => {
                        const next = [...prev];
                        list.forEach((v: any) => {
                          if (!next.some((x) => String(x.id) === String(v.id))) next.push(v);
                        });
                        return next;
                      });
                    }
                    return list.map((v: any) => {
                      const pName = v.product?.name || v.product_name || v.name || 'Product';
                      const sku = v.sku_code || v.sku || '';
                      const price =
                        v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.mrp ?? v.subscription_rule?.base_renewal_price;
                      const priceStr = price !== undefined && price !== null ? ` • ₹${Number(price).toFixed(2)}` : '';
                      return {
                        value: String(v.id),
                        label: `${pName} - ${v.name || 'Default'}${sku ? ` (${sku})` : ''}${priceStr}`,
                        meta: v,
                      };
                    });
                  },
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.45rem' }}>
              <div>
                <label className="si-m-label">Qty</label>
                <Input
                  type="number"
                  min="1"
                  step="1"
                  value={line.quantity}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'quantity', Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
              <div>
                <label className="si-m-label">Free Qty</label>
                <DecimalInput
                  aria-label="Free Qty"
                  min={0}
                  placeholder="0"
                  value={line.free_qty ?? 0}
                  disabled={isView}
                  onValueChange={(val) => handleLineChange(idx, 'free_qty', val)}
                />
              </div>
              <div>
                <label className="si-m-label">MRP (₹)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.mrp ?? 0}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'mrp', Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
              <div>
                <label className="si-m-label">Unit Price (₹)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.unit_price}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'unit_price', Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
              <div>
                <label className="si-m-label">Item Disc (₹)</label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={line.discount_amount ?? 0}
                  disabled={isView}
                  onChange={(e) => handleLineChange(idx, 'discount_amount', Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingTop: '0.35rem',
                borderTop: '1px dashed #cbd5e1',
              }}
            >
              <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Tax: ₹{Number(line.tax_amount || 0).toFixed(2)} ({line.tax_percent || 0}%)
              </span>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                Total: ₹{Number(line.line_total || 0).toFixed(2)}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
