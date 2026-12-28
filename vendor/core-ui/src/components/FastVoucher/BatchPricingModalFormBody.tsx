import React from 'react';
import { Layers, Barcode, AlertCircle } from 'lucide-react';
import { Button } from '../Button';
import { BatchPricingModalViewProps } from './BatchPricingModal.types';

const inputCls: React.CSSProperties = { width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.85rem', fontWeight: 600 };
const labelCls: React.CSSProperties = { display: 'block', fontSize: '0.75rem', fontWeight: 700, color: '#334155', marginBottom: '4px' };

export const BatchPricingModalFormBody: React.FC<BatchPricingModalViewProps> = ({
  onClose, batchCode, setBatchCode, mrp, salePrice, saleDiscount, barcode, setBarcode,
  pricingError, barcodeError, setBarcodeError, batches, loading, persistToBackend,
  onSelectBatch, onUpdatePricing, onValidateBarcode, onSubmit,
}) => (
  <form onSubmit={onSubmit} style={{ padding: '1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    {batches.length > 0 && (
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
        {batches.map((b) => (
          <button
            key={b.batch_code}
            type="button"
            onClick={() => onSelectBatch(b)}
            style={{
              padding: '4px 10px', borderRadius: '9999px', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer',
              border: batchCode === b.batch_code ? '1px solid #2563eb' : '1px solid #cbd5e1',
              backgroundColor: batchCode === b.batch_code ? '#eff6ff' : '#f8fafc',
              color: batchCode === b.batch_code ? '#1d4ed8' : '#334155',
            }}
          >
            {b.batch_code} · ₹{b.sale_price} (Stk: {b.available_stock})
          </button>
        ))}
      </div>
    )}

    <div>
      <label style={{ ...labelCls, display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Layers size={13} /> Batch Code</label>
      <input type="text" value={batchCode} onChange={(e) => setBatchCode(e.target.value)} placeholder="DEFAULT" style={inputCls} />
    </div>

    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.65rem' }}>
      <div>
        <label style={labelCls}>MRP (₹)</label>
        <input type="number" min="0" step="any" value={mrp === 0 ? '' : mrp} placeholder="0.00" onChange={(e) => onUpdatePricing(Number(e.target.value), salePrice, saleDiscount, 'mrp')} style={inputCls} />
      </div>
      <div>
        <label style={labelCls}>Sale Price (₹)</label>
        <input type="number" min="0" step="any" value={salePrice === 0 ? '' : salePrice} placeholder="0.00" onChange={(e) => onUpdatePricing(mrp, Number(e.target.value), saleDiscount, 'sale_price')} style={inputCls} />
      </div>
      <div>
        <label style={labelCls}>Sale Discount (₹)</label>
        <input type="number" min="0" step="any" value={saleDiscount === 0 ? '' : saleDiscount} placeholder="0.00" onChange={(e) => onUpdatePricing(mrp, salePrice, Number(e.target.value), 'sale_discount')} style={inputCls} />
      </div>
    </div>

    <div>
      <label style={{ ...labelCls, display: 'flex', alignItems: 'center', gap: '0.35rem' }}><Barcode size={14} /> Barcode</label>
      <input
        type="text"
        value={barcode}
        placeholder="Scan or enter barcode"
        onChange={(e) => { setBarcode(e.target.value); if (barcodeError) setBarcodeError(''); }}
        onBlur={(e) => onValidateBarcode(e.target.value)}
        style={{ ...inputCls, border: barcodeError ? '1px solid #ef4444' : '1px solid #cbd5e1' }}
      />
    </div>

    {(pricingError || barcodeError) && (
      <div role="alert" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', padding: '0.5rem 0.75rem', borderRadius: '8px', backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '0.78rem', fontWeight: 600 }}>
        <AlertCircle size={15} />
        <span>{pricingError || barcodeError}</span>
      </div>
    )}

    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid #e2e8f0' }}>
      <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
      <Button type="submit" variant="primary" disabled={loading || Boolean(pricingError) || Boolean(barcodeError)}>
        {persistToBackend ? 'Save Batch & Pricing' : 'Apply to Line'}
      </Button>
    </div>
  </form>
);
