import React from 'react';
import { Select } from '@geeksman/core-ui';
import { getCurrencySymbol } from '../utils/currency';
import type { useSalesOrderForm } from '../hooks/useSalesOrderForm';

export interface SalesOrderLogisticsSectionProps {
  form: ReturnType<typeof useSalesOrderForm>;
}

export const SalesOrderLogisticsSection: React.FC<SalesOrderLogisticsSectionProps> = ({ form }) => {
  const {
    isView,
    customerId,
    orgAddresses,
    billingAddress,
    setBillingAddress,
    shippingAddress,
    setShippingAddress,
    setIsDirty,
    setAddressModalType,
    setShowAddAddressModal,
    formatAddressString,
    notes,
    setNotes,
    currencyCode,
    calculatedSubtotal,
    calculatedTaxTotal,
    discountAmount,
    setDiscountAmount,
    shippingAmount,
    setShippingAmount,
    calculatedTotalAmount,
  } = form;

  return (
    <>
      <div className="so-card">
        <h3 className="so-card-title" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.6rem' }}>
          <span>🚚</span>
          <span>Billing & Shipping Logistics</span>
        </h3>

        <div className="so-address-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="so-field-label">Billing Address</label>
              {!isView && customerId && orgAddresses.length > 0 && (
                <Select
                  value=""
                  placeholder="Select saved address..."
                  onChange={(val) => {
                    const addr = orgAddresses.find((a) => String(a.id) === val);
                    if (addr) setBillingAddress(formatAddressString(addr));
                  }}
                  options={orgAddresses.map((a) => ({ value: String(a.id), label: `${a.address_line1}, ${a.city} (${a.type || 'General'})` }))}
                />
              )}
            </div>
            {isView ? (
              <div className="so-view-box">{billingAddress || 'No billing address provided.'}</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <textarea rows={3} placeholder="Enter billing address or select from saved addresses..." value={billingAddress} onChange={(e) => { setBillingAddress(e.target.value); setIsDirty(true); }} className="so-textarea" />
                {customerId && (
                  <button type="button" onClick={() => { setAddressModalType('BILLING'); setShowAddAddressModal(true); }} className="so-link-btn">
                    + Quick Add New Billing Address
                  </button>
                )}
              </div>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="so-field-label">Shipping Address</label>
              {!isView && customerId && orgAddresses.length > 0 && (
                <Select
                  value=""
                  placeholder="Select saved address..."
                  onChange={(val) => {
                    const addr = orgAddresses.find((a) => String(a.id) === val);
                    if (addr) setShippingAddress(formatAddressString(addr));
                  }}
                  options={orgAddresses.map((a) => ({ value: String(a.id), label: `${a.address_line1}, ${a.city} (${a.type || 'General'})` }))}
                />
              )}
            </div>
            {isView ? (
              <div className="so-view-box">{shippingAddress || 'No shipping address provided.'}</div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                <textarea rows={3} placeholder="Enter shipping address or select from saved addresses..." value={shippingAddress} onChange={(e) => { setShippingAddress(e.target.value); setIsDirty(true); }} className="so-textarea" />
                {customerId && (
                  <button type="button" onClick={() => { setAddressModalType('SHIPPING'); setShowAddAddressModal(true); }} className="so-link-btn">
                    + Quick Add New Shipping Address
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="so-card so-summary-grid">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <label className="so-field-label">Order Notes & Instructions</label>
          {isView ? (
            <div className="so-view-box" style={{ minHeight: '80px' }}>{notes || 'No special order notes or instructions.'}</div>
          ) : (
            <textarea rows={4} placeholder="Enter any internal order notes, customer special instructions, or terms..." value={notes} onChange={(e) => { setNotes(e.target.value); setIsDirty(true); }} className="so-textarea" />
          )}
        </div>

        <div className="so-summary-card">
          <h4 style={{ margin: 0, fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', borderBottom: '1px solid #e2e8f0', paddingBottom: '0.4rem' }}>
            Financial Summary ({currencyCode})
          </h4>
          <div className="so-summary-row">
            <span>Items Subtotal:</span>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>{getCurrencySymbol(currencyCode)} {calculatedSubtotal.toFixed(2)}</span>
          </div>
          <div className="so-summary-row">
            <span>Tax Total (GST):</span>
            <span style={{ fontWeight: 600, color: '#0f172a' }}>+{getCurrencySymbol(currencyCode)} {calculatedTaxTotal.toFixed(2)}</span>
          </div>
          <div className="so-summary-row">
            <span>Discount:</span>
            {isView ? (
              <span style={{ fontWeight: 600, color: '#b91c1c' }}>-{getCurrencySymbol(currencyCode)} {discountAmount.toFixed(2)}</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>- {getCurrencySymbol(currencyCode)}</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0"
                  value={discountAmount === 0 ? '' : discountAmount}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDiscountAmount(val === '' ? 0 : Math.max(0, parseFloat(val) || 0));
                    setIsDirty(true);
                  }}
                  style={{ width: '75px', padding: '3px 6px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', textAlign: 'right', outline: 'none' }}
                />
              </div>
            )}
          </div>
          <div className="so-summary-row">
            <span>Shipping & Freight:</span>
            {isView ? (
              <span style={{ fontWeight: 600 }}>+{getCurrencySymbol(currencyCode)} {shippingAmount.toFixed(2)}</span>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <span style={{ fontSize: '0.75rem', color: '#64748b' }}>+ {getCurrencySymbol(currencyCode)}</span>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={shippingAmount || ''}
                  onChange={(e) => { setShippingAmount(Math.max(0, parseFloat(e.target.value) || 0)); setIsDirty(true); }}
                  style={{ width: '75px', padding: '3px 6px', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '0.8rem', textAlign: 'right', outline: 'none' }}
                />
              </div>
            )}
          </div>
          <div className="so-summary-total">
            <span>Total Payable:</span>
            <span style={{ color: '#4f46e5' }}>{getCurrencySymbol(currencyCode)} {calculatedTotalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </>
  );
};
