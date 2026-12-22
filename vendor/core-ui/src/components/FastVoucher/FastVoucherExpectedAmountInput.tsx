import React from 'react';

interface FastVoucherExpectedAmountInputProps {
  expectedInvoiceAmount?: string;
  onExpectedInvoiceAmountChange: (val: string) => void;
}

export const FastVoucherExpectedAmountInput: React.FC<FastVoucherExpectedAmountInputProps> = ({
  expectedInvoiceAmount,
  onExpectedInvoiceAmountChange,
}) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', flexShrink: 0 }}>
    <label style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.75rem', fontWeight: 700, color: '#334155', whiteSpace: 'nowrap' }}>
      <span>Inv Amt</span>
    </label>
    <input
      type="number"
      min="0"
      step="0.01"
      value={expectedInvoiceAmount || ''}
      onChange={(e) => onExpectedInvoiceAmountChange(e.target.value)}
      placeholder="0.00"
      data-testid="expected-invoice-amount-input"
      style={{
        width: '105px',
        padding: '4px 8px',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        fontSize: '0.8rem',
        fontWeight: 600,
        outline: 'none',
        backgroundColor: '#ffffff',
      }}
    />
  </div>
);
