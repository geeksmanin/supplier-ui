import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, Select, apiClient } from '@geeksman/core-ui';
import { QuickQuantityModalProps, DocumentLineItem } from './QuickQuantityModal.types';

export const QuickQuantityModalDesktop: React.FC<QuickQuantityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  variants = [],
  setVariants,
  editIndex,
  title,
}) => {
  const qtyInputRef = useRef<HTMLInputElement>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [productName, setProductName] = useState<string>('');
  const [sku, setSku] = useState<string>('');
  const [hsn, setHsn] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [unitPrice, setUnitPrice] = useState<number>(0);
  const [taxPercent, setTaxPercent] = useState<number>(0);
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [lineTotal, setLineTotal] = useState<number>(0);
  const [productId, setProductId] = useState<string>('');
  const [loadingHsn, setLoadingHsn] = useState<boolean>(false);
  const [showAdvancedFields, setShowAdvancedFields] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen) {
      if (initialItem && (initialItem.variant_id || initialItem.product_id || initialItem.unit_price > 0)) {
        setSelectedVariantId(initialItem.variant_id || '');
        setProductName(initialItem.product_name_snapshot || 'Product');
        setSku(initialItem.sku || '');
        setHsn(initialItem.hsn_code_snapshot || '');
        setQuantity(initialItem.quantity || 1);
        setUnitPrice(initialItem.unit_price || 0);
        setTaxPercent(initialItem.tax_percent || 0);
        setTaxAmount(initialItem.tax_amount || 0);
        setLineTotal(initialItem.line_total || 0);
        setProductId(initialItem.product_id || '');
        setShowAdvancedFields(false);
      } else {
        setSelectedVariantId('');
        setProductName('');
        setSku('');
        setHsn('');
        setQuantity(1);
        setUnitPrice(0);
        setTaxPercent(0);
        setTaxAmount(0);
        setLineTotal(0);
        setProductId('');
        setShowAdvancedFields(true);
      }

      setTimeout(() => {
        if (qtyInputRef.current) {
          qtyInputRef.current.focus();
          qtyInputRef.current.select();
        }
      }, 60);
    }
  }, [isOpen, initialItem]);

  useEffect(() => {
    const qty = Number(quantity) || 0;
    const price = Number(unitPrice) || 0;
    const taxPct = Number(taxPercent) || 0;
    const base = qty * price;
    const computedTax = Number(((base * taxPct) / 100).toFixed(2));
    setTaxAmount(computedTax);
    setLineTotal(Number((base + computedTax).toFixed(2)));
  }, [quantity, unitPrice, taxPercent]);

  if (!isOpen) return null;

  const handleSelectVariant = (variantId: string, extraMeta?: any) => {
    setSelectedVariantId(variantId);
    const found = extraMeta || variants.find((v: any) => String(v.id) === String(variantId));
    if (found) {
      if (setVariants) {
        setVariants(prev => {
          if (!prev.some(x => String(x.id) === String(found.id))) {
            return [...prev, found];
          }
          return prev;
        });
      }
      const pId = String(found.product_id || found.productId || found.product?.id || '1');
      const pName = found.product?.name || found.productName || found.product_name || found.name || 'Product';
      const skuCode = found.sku_code || found.sku || found.skuCode || '';
      const hsnCode = found.hsn_code || found.hsn || found.hsnCode || found.product?.hsn_code || found.product?.hsn || '';
      const price = found.sale_price ?? found.salePrice ?? found.price ?? found.selling_price ?? found.mrp ?? found.subscription_rule?.base_renewal_price ?? 0;
      const rawTaxRate = found.tax_rate ?? found.tax_percent ?? found.taxRate ?? found.gst_rate ?? found.igst ?? found.product?.tax_rate ?? found.product?.gst_rate;
      const numTaxRate = Number(rawTaxRate);

      setProductId(pId);
      setProductName(pName);
      setSku(skuCode);
      setHsn(String(hsnCode));
      setUnitPrice(Number(price) || 0);

      if (!isNaN(numTaxRate) && numTaxRate > 0) {
        setTaxPercent(numTaxRate);
      } else if (hsnCode) {
        fetchHsnTaxRate(String(hsnCode));
      }

      setTimeout(() => {
        if (qtyInputRef.current) {
          qtyInputRef.current.focus();
          qtyInputRef.current.select();
        }
      }, 100);
    }
  };

  const fetchHsnTaxRate = (hsnCode: string) => {
    if (!hsnCode) return;
    setLoadingHsn(true);
    apiClient.get(`/catalogue/hsn-reference/search?q=${encodeURIComponent(hsnCode)}&limit=10`)
      .then(res => {
        const records = res?.data?.data?.records || res?.data?.records || res?.data?.data || (Array.isArray(res) ? res : []);
        const matched = Array.isArray(records) ? (records.find((r: any) => String(r.hsn).trim() === String(hsnCode).trim()) || records[0]) : null;
        if (matched) {
          const rate = Number(matched.igst) || Number(matched.gst_rate) || Number(matched.tax_rate) || 0;
          if (rate > 0) {
            setTaxPercent(rate);
          }
        }
      })
      .catch(() => {})
      .finally(() => setLoadingHsn(false));
  };

  const handleSelectHsn = (hsnValue: string, extraMeta?: any) => {
    setHsn(hsnValue);
    const rate = extraMeta ? (Number(extraMeta.igst) || Number(extraMeta.gst_rate) || Number(extraMeta.tax_percent) || Number(extraMeta.tax_rate) || 0) : 0;
    if (rate > 0) {
      setTaxPercent(rate);
    } else if (hsnValue) {
      fetchHsnTaxRate(hsnValue);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVariantId && !productName) {
      alert('Please select a product or variant');
      return;
    }

    const item: DocumentLineItem = {
      product_id: productId || '1',
      variant_id: selectedVariantId,
      product_name_snapshot: productName,
      sku: sku,
      hsn_code_snapshot: hsn,
      quantity: Number(quantity) || 1,
      unit_price: Number(unitPrice) || 0,
      tax_percent: Number(taxPercent) || 0,
      tax_amount: Number(taxAmount) || 0,
      line_total: Number(lineTotal) || 0,
    };

    onSave(item);
    onClose();
  };

  const lineVariantOptions = variants.map((v: any) => {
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

  const baseAmount = (Number(quantity) || 0) * (Number(unitPrice) || 0);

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

        <form onSubmit={handleSubmit} style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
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
                onClick={() => setShowAdvancedFields(prev => !prev)}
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
                onChange={(val, opt: any) => handleSelectVariant(String(val), opt?.meta)}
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
                  onChange={(val, opt: any) => handleSelectHsn(String(val || ''), opt?.meta)}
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
                      handleSubmit(e);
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
