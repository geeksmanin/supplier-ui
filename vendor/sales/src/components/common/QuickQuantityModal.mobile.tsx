import React, { useState, useEffect, useRef } from 'react';
import { Button, Input, Select, apiClient } from '@geeksman/core-ui';
import { QuickQuantityModalProps, DocumentLineItem } from './QuickQuantityModal.types';
import { X, Check } from 'lucide-react';

export const QuickQuantityModalMobile: React.FC<QuickQuantityModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialItem,
  variants = [],
  setVariants,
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
      }

      setTimeout(() => {
        if (qtyInputRef.current) {
          qtyInputRef.current.focus();
          qtyInputRef.current.select();
        }
      }, 100);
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

  const baseAmount = (Number(quantity) || 0) * (Number(unitPrice) || 0);

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.6)',
        backdropFilter: 'blur(4px)',
        zIndex: 100000,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-end',
      }}
    >
      <div
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px 24px 0 0',
          width: '100%',
          maxHeight: '85vh',
          overflowY: 'auto',
          boxShadow: '0 -10px 25px rgba(0, 0, 0, 0.15)',
          display: 'flex',
          flexDirection: 'column',
          boxSizing: 'border-box',
          paddingBottom: 'env(safe-area-inset-bottom, 1rem)',
        }}
      >
        {/* Bottom Sheet Handle */}
        <div style={{ width: '36px', height: '4px', backgroundColor: '#cbd5e1', borderRadius: '9999px', margin: '0.65rem auto 0.25rem auto' }} />

        {/* Mobile Header */}
        <div style={{ padding: '0.75rem 1.25rem', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0f172a' }}>
              {title || 'Set Quantity'}
            </h3>
            <p style={{ margin: '2px 0 0 0', fontSize: '0.72rem', color: '#64748b' }}>
              {productName || 'Confirm product item details'}
            </p>
          </div>
          <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          {Boolean(productName) && (
            <div style={{ backgroundColor: '#eff6ff', borderRadius: '10px', padding: '0.65rem 0.85rem', border: '1px solid #bfdbfe' }}>
              <div style={{ fontSize: '0.86rem', fontWeight: 700, color: '#1e40af' }}>{productName}</div>
              <div style={{ fontSize: '0.7rem', color: '#3b82f6', marginTop: '2px', display: 'flex', gap: '0.5rem' }}>
                {sku && <span>SKU: {sku}</span>}
                <span>Unit Price: ₹{Number(unitPrice).toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Big Touch-Friendly Quantity Control */}
          <div style={{ backgroundColor: '#f8fafc', borderRadius: '12px', padding: '1rem', border: '1px solid #e2e8f0', textOverflow: 'clip' }}>
            <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#1e40af', marginBottom: '0.5rem', textAlign: 'center' }}>
              Select Item Quantity
            </label>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem' }}>
              <button
                type="button"
                onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#ffffff', border: '1px solid #cbd5e1', fontSize: '1.4rem', fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                -
              </button>
              <input
                ref={qtyInputRef}
                type="number"
                min="1"
                step="1"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
                style={{
                  width: '90px',
                  height: '48px',
                  fontSize: '1.3rem',
                  fontWeight: 800,
                  textAlign: 'center',
                  borderRadius: '10px',
                  border: '2px solid #2563eb',
                  backgroundColor: '#ffffff',
                  color: '#1d4ed8',
                  outline: 'none',
                }}
              />
              <button
                type="button"
                onClick={() => setQuantity(prev => prev + 1)}
                style={{ width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#2563eb', border: 'none', fontSize: '1.4rem', fontWeight: 700, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
              >
                +
              </button>
            </div>
          </div>

          {/* Line Total Summary */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem 1rem', backgroundColor: '#eff6ff', borderRadius: '10px', fontWeight: 700, color: '#1d4ed8' }}>
            <span>Calculated Total:</span>
            <span style={{ fontSize: '1.05rem' }}>₹{lineTotal.toFixed(2)}</span>
          </div>

          <Button type="submit" variant="primary" style={{ height: '46px', fontSize: '0.9rem', fontWeight: 700, width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}>
            <Check size={18} />
            <span>Confirm & Add Item</span>
          </Button>
        </form>
      </div>
    </div>
  );
};
