import React from 'react';
import { challanStyles as s } from './SalesChallanFormPage.styles';

interface SalesChallanAddressesBoxProps {
  isView: boolean;
  formData: any;
  orgAddresses: any[];
  updateField: (field: string, value: any) => void;
}

export const SalesChallanAddressesBox: React.FC<SalesChallanAddressesBoxProps> = ({
  isView,
  formData,
  orgAddresses,
  updateField,
}) => (
  <div style={{
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '1rem',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #f1f5f9',
    padding: '0.85rem',
  }}>
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
          📦 Shipping / Delivery Address
        </label>
        {!isView && orgAddresses.length > 0 && (
          <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
            {orgAddresses.length} address(es) saved
          </span>
        )}
      </div>
      {isView ? (
        <div style={{ fontSize: '0.82rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', minHeight: '42px' }}>
          {formData.shipping_address || 'No shipping address specified'}
        </div>
      ) : (
        <textarea
          rows={2}
          placeholder="Enter shipping / delivery address..."
          value={formData.shipping_address || ''}
          onChange={(e) => updateField('shipping_address', e.target.value)}
          style={s.textarea}
        />
      )}
    </div>

    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: '#334155' }}>
          🧾 Billing Address
        </label>
      </div>
      {isView ? (
        <div style={{ fontSize: '0.82rem', color: '#334155', backgroundColor: '#f8fafc', padding: '0.5rem', borderRadius: '6px', minHeight: '42px' }}>
          {formData.billing_address || 'No billing address specified'}
        </div>
      ) : (
        <textarea
          rows={2}
          placeholder="Enter billing address..."
          value={formData.billing_address || ''}
          onChange={(e) => updateField('billing_address', e.target.value)}
          style={s.textarea}
        />
      )}
    </div>
  </div>
);
