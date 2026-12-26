import React from 'react';
import { DecimalInput } from '../DecimalInput';

interface VoucherQuickRowStepperQtySectionProps {
  qty: number;
  setQty: (qty: number) => void;
  freeQty?: number;
  setFreeQty?: (freeQty: number) => void;
  showBatch: boolean;
  showExpiry: boolean;
  qtyInputRef: React.RefObject<HTMLInputElement>;
  freeQtyInputRef?: React.RefObject<HTMLInputElement>;
  packagingSelectRef: React.RefObject<HTMLSelectElement>;
  batchInputRef: React.RefObject<HTMLInputElement | HTMLSelectElement>;
  expiryInputRef: React.RefObject<HTMLInputElement>;
  rateInputRef: React.RefObject<HTMLInputElement>;
}

export const VoucherQuickRowStepperQtySection: React.FC<VoucherQuickRowStepperQtySectionProps> = ({
  qty,
  setQty,
  freeQty = 0,
  setFreeQty,
  showBatch,
  showExpiry,
  qtyInputRef,
  freeQtyInputRef,
  packagingSelectRef,
  batchInputRef,
  expiryInputRef,
  rateInputRef,
}) => {
  const focusNextAfterFreeQty = () => {
    if (packagingSelectRef.current) {
      packagingSelectRef.current.focus();
    } else if (showBatch && batchInputRef.current) {
      batchInputRef.current.focus();
    } else if (showExpiry && expiryInputRef.current) {
      expiryInputRef.current.focus();
    } else if (rateInputRef.current) {
      rateInputRef.current.focus();
    }
  };

  return (
    <>
      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          Quantity *
        </label>
        <input
          ref={qtyInputRef}
          type="number"
          min="0.01"
          step="any"
          value={qty || ''}
          onChange={(e) => setQty(Number(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              if (freeQtyInputRef?.current) {
                freeQtyInputRef.current.focus();
              } else {
                focusNextAfterFreeQty();
              }
            } else if (e.key === 'Escape') {
              e.stopPropagation();
            }
          }}
          style={{
            width: '100%',
            padding: '7px 10px',
            fontSize: '0.875rem',
            fontWeight: 700,
            borderRadius: '6px',
            border: '1.5px solid #2563eb',
            outline: 'none',
            backgroundColor: '#eff6ff',
            color: '#1e3a8a',
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: '0.7rem', fontWeight: 700, color: '#334155', marginBottom: '4px' }}>
          Free Qty
        </label>
        <DecimalInput
          ref={freeQtyInputRef}
          aria-label="Free Qty"
          min={0}
          placeholder="0"
          value={freeQty}
          onValueChange={(val) => setFreeQty?.(val)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              e.stopPropagation();
              focusNextAfterFreeQty();
            } else if (e.key === 'Escape') {
              e.stopPropagation();
            }
          }}
          style={{
            width: '100%',
            padding: '7px 10px',
            fontSize: '0.875rem',
            fontWeight: 600,
            borderRadius: '6px',
            border: '1px solid #cbd5e1',
            outline: 'none',
            backgroundColor: '#f8fafc',
            color: '#0f172a',
          }}
        />
      </div>
    </>
  );
};
