import React from 'react';
import { Button, Input, Select } from '@geeksman/core-ui';
import { QuickQuantityModalViewProps } from './QuickQuantityModal.types';

export const QuickQuantityModalDesktop: React.FC<QuickQuantityModalViewProps> = ({
  isOpen,
  onClose,
  variants = [],
  setVariants,
  editIndex,
  title,
  qtyInputRef,
  selectedVariantId,
  productName,
  setProductName,
  sku,
  setSku,
  hsn,
  quantity,
  setQuantity,
  unitPrice,
  setUnitPrice,
  taxPercent,
  setTaxPercent,
  taxAmount,
  lineTotal,
  loadingHsn,
  showAdvancedFields,
  setShowAdvancedFields,
  onSelectVariant,
  onSelectHsn,
  onSubmit,
}) => {
  if (!isOpen) return null;

  const baseAmount = (Number(quantity) || 0) * (Number(unitPrice) || 0);
  const lineVariantOptions = variants.map((v: any) => ({
    value: String(v.id),
    label: v.product?.name
      ? `${v.product.name}${v.sku_code ? ` (${v.sku_code})` : ''}`
      : (v.name || v.sku_code || String(v.id)),
    meta: v,
  }));

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 100000,
        padding: '1rem',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '16px',
          width: '520px',
          maxWidth: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            padding: '1.1rem 1.5rem',
            borderBottom: '1px solid #f1f5f9',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            backgroundColor: '#f8fafc',
            borderRadius: '16px 16px 0 0',
          }}
        >
          <div>
            <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
              {title || (selectedVariantId || productName ? 'Set Quantity & Confirm Item' : editIndex !== undefined && editIndex !== null ? 'Edit Line Item' : '+ Add Item')}
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.74rem', color: '#64748b' }}>
              {selectedVariantId || productName ? 'Enter item quantity below and press Enter to confirm.' : 'Select a product variant, confirm HSN & GST tax rate, and set quantity.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              fontSize: '1.4rem',
              cursor: 'pointer',
              color: '#94a3b8',
              lineHeight: 1,
            }}
          >
            &times;
          </button>
        </div>

        <form onSubmit={onSubmit} style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {Boolean(selectedVariantId || productName) && (
            <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '0.75rem 1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#1e40af' }}>{productName}</div>
                <div style={{ fontSize: '0.72rem', color: '#3b82f6', display: 'flex', flexWrap: 'wrap', gap: '0.65rem', marginTop: '3px' }}>
                  {sku && <span>SKU: <strong>{sku}</strong></span>}
                  {hsn && <span>HSN: <strong>{hsn}</strong></span>}
                  <span>Unit Price: <strong>₹{Number(unitPrice).toFixed(2)}</strong></span>
                  <span>GST: <strong>{taxPercent}%</strong></span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdvancedFields(!showAdvancedFields)}
                style={{ fontSize: '0.7rem', color: '#2563eb', background: '#ffffff', border: '1px solid #bfdbfe', borderRadius: '4px', padding: '3px 8px', cursor: 'pointer', fontWeight: 600, whiteSpace: 'nowrap' }}
              >
                {showAdvancedFields ? 'Hide Details' : 'Edit Rate / HSN'}
              </button>
            </div>
          )}

          {(showAdvancedFields || (!selectedVariantId && !productName)) && (
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                Product / Variant <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <Select
                style={{ height: '38px', fontSize: '0.82rem' }}
                dropdownStyle={{ zIndex: 100001, minWidth: '400px' }}
                options={lineVariantOptions}
                value={selectedVariantId}
                onChange={(val, opt: any) => onSelectVariant(String(val), opt?.meta)}
                placeholder="Search by product name, SKU, or attribute..."
                async={{
                  url: '/catalogue/variants',
                  searchParam: 'search',
                  params: { limit: 50 },
                  debounceMs: 250,
                  minSearchLength: 0,
                  transform: (res: any) => {
                    const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
                    if (setVariants) {
                      setVariants(prev => {
                        const next = [...prev];
                        list.forEach((v: any) => {
                          if (!next.some(x => String(x.id) === String(v.id))) {
                            next.push(v);
                          }
                        });
                        return next;
                      });
                    }
                    return list.map((v: any) => {
                      const pName = v.product?.name || v.product_name || v.name || 'Product';
                      const skuCode = v.sku_code || v.sku || '';
                      const price = v.sale_price ?? v.salePrice ?? v.price ?? v.selling_price ?? v.mrp ?? v.subscription_rule?.base_renewal_price;
                      const priceStr = price !== undefined && price !== null ? ` • ₹${Number(price).toFixed(2)}` : '';
                      return {
                        value: String(v.id),
                        label: `${pName} - ${v.name || 'Default'}${skuCode ? ` (${skuCode})` : ''}${priceStr}`,
                        meta: v,
                      };
                    });
                  },
                }}
              />
              {sku && (
                <div style={{ marginTop: '4px', fontSize: '0.72rem', color: '#64748b' }}>
                  SKU: <span style={{ fontFamily: 'monospace', fontWeight: 600, color: '#0f172a' }}>{sku}</span>
                </div>
              )}
            </div>
          )}

          {(showAdvancedFields || (!selectedVariantId && !productName)) && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  HSN / SAC Code {loadingHsn && <span style={{ fontSize: '0.7rem', color: '#2563eb' }}>(Resolving...)</span>}
                </label>
                <Select
                  value={hsn}
                  style={{ height: '38px', fontSize: '0.82rem' }}
                  dropdownStyle={{ zIndex: 100001, minWidth: '340px' }}
                  placeholder="Search HSN code..."
                  options={[
                    { value: '', label: 'None' },
                    ...(hsn ? [{ value: hsn, label: hsn }] : []),
                  ]}
                  onChange={(val, opt: any) => onSelectHsn(String(val || ''), opt?.meta)}
                  async={{
                    url: '/catalogue/hsn-reference/search',
                    searchParam: 'q',
                    params: { limit: 25 },
                    debounceMs: 250,
                    minSearchLength: 0,
                    transform: (res: any) => {
                      const records = res?.data?.data?.records || res?.data?.records || res?.data?.data || (Array.isArray(res) ? res : []);
                      return [
                        { value: '', label: 'None' },
                        ...records.map((h: any) => ({
                          value: String(h.hsn),
                          label: `${h.hsn} (${h.igst}% GST) - ${h.description?.length > 25 ? h.description.slice(0, 25) + '...' : h.description}`,
                          meta: h,
                        })),
                      ];
                    },
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                  GST Tax Rate (%)
                </label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  style={{ height: '38px', fontSize: '0.82rem' }}
                  value={taxPercent}
                  onChange={(e) => setTaxPercent(Math.max(0, Number(e.target.value) || 0))}
                />
              </div>
            </div>
          )}

          <div style={{ backgroundColor: '#ffffff', borderRadius: '10px', border: '1px solid #e2e8f0', padding: '0.85rem 1rem', boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: showAdvancedFields ? '1fr 1fr' : '1fr', gap: '0.75rem', alignItems: 'center' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e40af', marginBottom: '0.35rem' }}>
                  Quantity <span style={{ color: '#ef4444' }}>*</span> <span style={{ fontSize: '0.7rem', fontWeight: 500, color: '#64748b' }}>(Type & Press Enter)</span>
                </label>
                <input
                  ref={qtyInputRef}
                  type="number"
                  min="1"
                  step="1"
                  placeholder="1"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onSubmit(e);
                    }
                  }}
                  style={{
                    width: '100%',
                    height: '42px',
                    fontSize: '1.15rem',
                    fontWeight: 700,
                    color: '#1d4ed8',
                    padding: '0 0.85rem',
                    borderRadius: '8px',
                    border: '2px solid #2563eb',
                    outline: 'none',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit',
                    backgroundColor: '#eff6ff',
                    boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.15)',
                  }}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>

              {showAdvancedFields && (
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>
                    Unit Price (₹) <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    style={{ height: '38px', fontSize: '0.82rem' }}
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Math.max(0, Number(e.target.value) || 0))}
                  />
                </div>
              )}
            </div>
          </div>

          <div
            style={{
              backgroundColor: '#f8fafc',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              padding: '0.85rem 1rem',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.4rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
              <span>Base Value ({quantity} × ₹{Number(unitPrice).toFixed(2)}):</span>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>₹{baseAmount.toFixed(2)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: '#64748b' }}>
              <span>Tax Amount ({taxPercent}% GST):</span>
              <span style={{ fontWeight: 600, color: '#059669' }}>+ ₹{taxAmount.toFixed(2)}</span>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: '0.95rem',
                fontWeight: 700,
                color: '#1d4ed8',
                borderTop: '1px solid #cbd5e1',
                paddingTop: '0.4rem',
                marginTop: '0.2rem',
              }}
            >
              <span>Calculated Line Total:</span>
              <span>₹{lineTotal.toFixed(2)}</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" type="button" onClick={onClose} style={{ height: '38px' }}>
              Cancel
            </Button>
            <Button variant="primary" type="submit" style={{ height: '38px', minWidth: '140px', fontWeight: 700 }}>
              {selectedVariantId || productName ? 'Confirm & Save (Enter ↵)' : editIndex !== undefined && editIndex !== null ? 'Save Changes' : '+ Add Item'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
