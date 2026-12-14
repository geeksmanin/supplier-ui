import React from 'react';

interface VoucherQuickRowPricingSectionProps {
  mrp: number;
  setMrp?: (val: number) => void;
  salesPrice: number;
  setSalesPrice?: (val: number) => void;
  saleDiscount: number;
  setSaleDiscount?: (val: number) => void;
  barcode: string;
  setBarcode?: (val: string) => void;
  validateLineBarcode?: (val: string) => Promise<boolean>;
  pricingError: string;
  barcodeError: string;
  onOpenBatchPricingModal?: () => void;
  handleCommit: () => void;
}

export const VoucherQuickRowPricingSection: React.FC<VoucherQuickRowPricingSectionProps> = ({
  mrp,
  setMrp,
  salesPrice,
  setSalesPrice,
  saleDiscount,
  setSaleDiscount,
  barcode,
  setBarcode,
  validateLineBarcode,
  pricingError,
  barcodeError,
  onOpenBatchPricingModal,
  handleCommit,
}) => {
  const onEnterCommit = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      handleCommit();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
    }
  };

  return (
    <>
      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          MRP (₹)
        </label>
        <input
          type="number"
          min="0"
          step="any"
          aria-label="MRP (₹)"
          value={mrp === 0 ? '' : mrp}
          placeholder="0.00"
          onChange={(e) => setMrp?.(Math.max(0, Number(e.target.value)))}
          onKeyDown={onEnterCommit}
          style={{
            width: '100%',
            padding: '7px 10px',
            fontSize: '0.875rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
          }}
        />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          Sale Price (₹)
        </label>
        <input
          type="number"
          min="0"
          step="any"
          aria-label="Sale Price (₹)"
          value={salesPrice === 0 ? '' : salesPrice}
          placeholder="0.00"
          onChange={(e) => setSalesPrice?.(Math.max(0, Number(e.target.value)))}
          onKeyDown={onEnterCommit}
          style={{
            width: '100%',
            padding: '7px 10px',
            fontSize: '0.875rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: pricingError ? '1px solid #ef4444' : '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
          }}
        />
      </div>
      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          Sale Discount (₹)
        </label>
        <input
          type="number"
          min="0"
          step="any"
          aria-label="Sale Discount (₹)"
          value={saleDiscount === 0 ? '' : saleDiscount}
          placeholder="0.00"
          onChange={(e) => setSaleDiscount?.(Math.max(0, Number(e.target.value)))}
          onKeyDown={onEnterCommit}
          style={{
            width: '100%',
            padding: '7px 10px',
            fontSize: '0.875rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: pricingError ? '1px solid #ef4444' : '1px solid #cbd5e1',
            backgroundColor: '#ffffff',
          }}
        />
      </div>
      <div style={{ gridColumn: 'span 2', minWidth: 0 }}>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          Barcode
        </label>
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
          <input
            type="text"
            aria-label="Barcode"
            value={barcode}
            placeholder="Scan or type..."
            onChange={(e) => setBarcode?.(e.target.value)}
            onBlur={(e) => validateLineBarcode?.(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                if (validateLineBarcode) {
                  validateLineBarcode(barcode).then((ok) => {
                    if (ok) handleCommit();
                  });
                } else {
                  handleCommit();
                }
              } else if (e.key === 'Escape') {
                e.stopPropagation();
              }
            }}
            style={{
              flex: '1 1 120px',
              minWidth: '110px',
              padding: '7px 10px',
              fontSize: '0.82rem',
              fontWeight: 600,
              borderRadius: '6px',
              border: barcodeError ? '1px solid #ef4444' : '1px solid #cbd5e1',
              backgroundColor: '#ffffff',
            }}
          />
          {onOpenBatchPricingModal && (
            <button
              type="button"
              onClick={onOpenBatchPricingModal}
              title="Batch & Pricing Setup"
              style={{
                padding: '0 8px',
                fontSize: '0.72rem',
                fontWeight: 700,
                borderRadius: '6px',
                border: '1px solid #bfdbfe',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              Batch &amp; Pricing
            </button>
          )}
        </div>
      </div>
      {(pricingError || barcodeError) && (
        <div role="alert" style={{ gridColumn: '1 / -1', fontSize: '0.75rem', fontWeight: 600, color: '#dc2626' }}>
          {pricingError || barcodeError}
        </div>
      )}
    </>
  );
};

