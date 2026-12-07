import React from 'react';
import { CreditCard } from 'lucide-react';
import { Select } from '@geeksman/core-ui';
import { CustomerReferenceInvoice } from '../../../../types/customerSupport';

interface CustomerInvoicePickerProps {
  invoices: CustomerReferenceInvoice[];
  selectedInvoiceId: string;
  onSelectInvoice: (id: string, number: string) => void;
  disabled?: boolean;
}

export const CustomerInvoicePicker: React.FC<CustomerInvoicePickerProps> = ({
  invoices,
  selectedInvoiceId,
  onSelectInvoice,
  disabled = false,
}) => {
  const selected = invoices.find((i) => i.id === selectedInvoiceId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      <label style={{ fontSize: '12px', fontWeight: 600, color: '#475569', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <CreditCard size={14} color="#f59e0b" />
        Select Related Invoice <span style={{ color: '#ef4444' }}>*</span>
      </label>

      <Select
        value={selectedInvoiceId}
        onChange={(val) => {
          const id = String(val || '');
          const inv = invoices.find((i) => i.id === id);
          onSelectInvoice(id, inv ? inv.number : '');
        }}
        disabled={disabled}
        placeholder={`-- Choose an invoice (${invoices.length} available) --`}
        options={invoices.map((inv) => ({
          value: inv.id,
          label: `${inv.number} · ₹${inv.amount.toLocaleString()} (${inv.payment_status})`,
        }))}
      />

      {selected && (
        <div
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            backgroundColor: '#fffbeb',
            border: '1px solid #fef3c7',
            fontSize: '12px',
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          <span>Invoice Date: <strong>{selected.date ? new Date(selected.date).toLocaleDateString() : 'Recent'}</strong></span>
          <span>Amount: <strong>₹{selected.amount.toLocaleString()}</strong></span>
          <span>Status: <strong style={{ color: selected.payment_status.toLowerCase() === 'paid' ? '#16a34a' : '#d97706' }}>{selected.payment_status}</strong></span>
        </div>
      )}
    </div>
  );
};
