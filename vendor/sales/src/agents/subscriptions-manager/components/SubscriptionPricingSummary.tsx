import React from 'react';
import { Pricing3DIcon } from '@geeksman/core-ui';

export interface SubscriptionPricingSummaryProps {
  baseTotal: number;
  addonTotal: number;
  totalTax: number;
  grandTotal: number;
  quantity: number;
  unitPrice: number;
  addonSeats: number;
  addonSeatRate: number;
}

export const SubscriptionPricingSummary: React.FC<SubscriptionPricingSummaryProps> = ({
  baseTotal,
  addonTotal,
  totalTax,
  grandTotal,
  quantity,
  unitPrice,
  addonSeats,
  addonSeatRate,
}) => {
  return (
    <div
      style={{
        backgroundColor: '#EFF6FF',
        borderRadius: '12px',
        border: '1px solid #BFDBFE',
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
        fontStyle: 'normal',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#1E40AF' }}>
        <span>Base Subtotal ({quantity} seats × ₹{unitPrice}):</span>
        <span style={{ fontWeight: 600 }}>
          ₹{baseTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      </div>

      {addonTotal > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#1E40AF' }}>
          <span>Addon Seats ({addonSeats} seats × ₹{addonSeatRate} × 12m):</span>
          <span style={{ fontWeight: 600 }}>
            ₹{addonTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
          </span>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#1E40AF' }}>
        <span>GST Taxes (CGST 9% + SGST 9%):</span>
        <span style={{ fontWeight: 600 }}>
          ₹{totalTax.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '14px',
          fontWeight: 700,
          color: '#1E3A8A',
          paddingTop: '6px',
          borderTop: '1px dashed #93C5FD',
        }}
      >
        <span>Grand Total Payable:</span>
        <span>₹{grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span>
      </div>
    </div>
  );
};
