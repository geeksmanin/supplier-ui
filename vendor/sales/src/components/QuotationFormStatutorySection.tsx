import React from 'react';
import { Select, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';

interface QuotationFormStatutorySectionProps {
  variant: 'desktop' | 'mobile';
  isView: boolean;
  customerId: string;
  customerGstin: string;
  setCustomerGstin: (v: string) => void;
  customerPan: string;
  setCustomerPan: (v: string) => void;
  customerRegType: string;
  setCustomerRegType: (v: string) => void;
  placeOfSupply: string;
  setPlaceOfSupply: (v: string) => void;
  billingAddress: string;
  setBillingAddress: (v: string) => void;
  shippingAddress: string;
  setShippingAddress: (v: string) => void;
  setIsDirty: (v: boolean) => void;
}

export const QuotationFormStatutorySection: React.FC<QuotationFormStatutorySectionProps> = ({
  variant,
  isView,
  customerId,
  customerGstin,
  setCustomerGstin,
  customerPan,
  setCustomerPan,
  customerRegType,
  setCustomerRegType,
  placeOfSupply,
  setPlaceOfSupply,
  billingAddress,
  setBillingAddress,
  shippingAddress,
  setShippingAddress,
  setIsDirty,
}) => {
  if (!customerId) return null;
  const isMobile = variant === 'mobile';

  const handleGstinChange = (raw: string) => {
    const val = raw.toUpperCase();
    setCustomerGstin(val);
    setIsDirty(true);
    if (!customerPan && val.length >= 12) {
      setCustomerPan(val.substring(2, 12));
    }
    if (val.length >= 2) {
      const stateCode = val.substring(0, 2);
      const matched = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCode))?.label;
      if (matched) setPlaceOfSupply(matched);
    }
  };

  const monoInputStyle: React.CSSProperties = {
    width: '100%',
    padding: isMobile ? '0.4rem 0.5rem' : '0.42rem 0.65rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: isMobile ? '0.75rem' : '0.82rem',
    fontFamily: 'monospace',
    fontWeight: 600,
    color: '#1e293b',
    boxSizing: 'border-box',
    outline: 'none',
    backgroundColor: '#ffffff',
  };

  const addressTextareaStyle: React.CSSProperties = {
    width: '100%',
    padding: isMobile ? '0.4rem 0.5rem' : '0.42rem 0.65rem',
    borderRadius: '6px',
    border: '1px solid #cbd5e1',
    fontSize: isMobile ? '0.75rem' : '0.8rem',
    color: '#1e293b',
    boxSizing: 'border-box',
    outline: 'none',
    resize: 'vertical',
    backgroundColor: '#ffffff',
  };

  return (
    <>
      <div style={{
        marginTop: isMobile ? 0 : '0.25rem',
        backgroundColor: '#f8fafc',
        borderRadius: '10px',
        border: '1px solid #e2e8f0',
        padding: isMobile ? '0.65rem 0.75rem' : '0.85rem 1rem',
        display: 'flex',
        flexDirection: 'column',
        gap: isMobile ? '0.5rem' : '0.75rem',
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: isMobile ? undefined : '1px solid #e2e8f0',
          paddingBottom: isMobile ? 0 : '0.45rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: isMobile ? '0.72rem' : '0.8rem', fontWeight: 700, color: isMobile ? '#334155' : '#1e293b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isMobile ? 'Statutory & Tax Details' : '🏢 Statutory & GST Tax Information'}
            </span>
            {!isMobile && placeOfSupply && (
              <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 8px', borderRadius: '9999px', backgroundColor: '#eff6ff', color: '#2563eb', border: '1px solid #bfdbfe' }}>
                Place of Supply: {placeOfSupply}
              </span>
            )}
          </div>
          <span style={{
            fontSize: isMobile ? '0.68rem' : '0.72rem',
            fontWeight: 700,
            padding: isMobile ? '2px 7px' : '3px 10px',
            borderRadius: '9999px',
            backgroundColor: customerGstin ? '#dcfce7' : '#f1f5f9',
            color: customerGstin ? '#15803d' : '#64748b',
            border: `1px solid ${customerGstin ? '#bbf7d0' : '#cbd5e1'}`,
          }}>
            {customerRegType || (customerGstin ? 'Regular GST' : 'Unregistered')}
          </span>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr 1fr 1fr 1fr', gap: isMobile ? '0.45rem' : '0.75rem', alignItems: 'flex-end' }}>
          <div>
            <label style={{ display: 'block', fontSize: isMobile ? '0.66rem' : '0.72rem', color: isMobile ? '#64748b' : '#475569', fontWeight: isMobile ? 600 : 700, marginBottom: isMobile ? '0.15rem' : '0.25rem' }}>
              GSTIN / Tax ID
            </label>
            {isView ? (
              <div style={{ fontSize: isMobile ? '0.75rem' : '0.85rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                {customerGstin || 'Not provided'}
              </div>
            ) : (
              <input
                type="text"
                value={customerGstin}
                onChange={(e) => handleGstinChange(e.target.value)}
                placeholder={isMobile ? '15-DIGIT GSTIN' : 'e.g. 33AAAPJ1234A1Z5'}
                style={monoInputStyle}
              />
            )}
          </div>

          <div>
            <label style={{ display: 'block', fontSize: isMobile ? '0.66rem' : '0.72rem', color: isMobile ? '#64748b' : '#475569', fontWeight: isMobile ? 600 : 700, marginBottom: isMobile ? '0.15rem' : '0.25rem' }}>
              PAN Number
            </label>
            {isView ? (
              <div style={{ fontSize: isMobile ? '0.75rem' : '0.85rem', fontWeight: 600, color: '#0f172a', fontFamily: 'monospace' }}>
                {customerPan || 'Not provided'}
              </div>
            ) : (
              <input
                type="text"
                value={customerPan}
                onChange={(e) => { setCustomerPan(e.target.value.toUpperCase()); setIsDirty(true); }}
                placeholder={isMobile ? '10-DIGIT PAN' : 'e.g. AAAPJ1234A'}
                style={monoInputStyle}
              />
            )}
          </div>

          {!isMobile && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                  Registration Type
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>{customerRegType || 'Regular'}</div>
                ) : (
                  <Select
                    value={customerRegType}
                    onChange={(val) => { setCustomerRegType(String(val)); setIsDirty(true); }}
                    options={[
                      { value: 'Regular', label: 'Regular' },
                      { value: 'Composition', label: 'Composition' },
                      { value: 'Unregistered', label: 'Unregistered / Consumer' },
                      { value: 'Overseas', label: 'Overseas / SEZ' },
                    ]}
                  />
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>
                  Place of Supply
                </label>
                {isView ? (
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: '#0f172a' }}>{placeOfSupply || 'Not specified'}</div>
                ) : (
                  <Select
                    value={placeOfSupply}
                    onChange={(val) => { setPlaceOfSupply(String(val)); setIsDirty(true); }}
                    placeholder="Select State / POS..."
                    options={INDIAN_STATES_GST_OPTIONS.map(opt => ({ value: opt.label, label: opt.label }))}
                  />
                )}
              </div>
            </>
          )}
        </div>

        {isMobile && placeOfSupply && (
          <div style={{ fontSize: '0.68rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <span>Place of Supply:</span>
            <span style={{ fontWeight: 700, color: '#1e293b' }}>{placeOfSupply}</span>
          </div>
        )}

        {!isMobile && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.25rem' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>Billing Address</label>
              {isView ? (
                <div style={{ fontSize: '0.82rem', color: '#334155' }}>{billingAddress || 'No billing address'}</div>
              ) : (
                <textarea rows={2} value={billingAddress} onChange={(e) => { setBillingAddress(e.target.value); setIsDirty(true); }} placeholder="Customer billing address..." style={addressTextareaStyle} />
              )}
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.72rem', color: '#475569', fontWeight: 700, marginBottom: '0.25rem' }}>Shipping / Delivery Address</label>
              {isView ? (
                <div style={{ fontSize: '0.82rem', color: '#334155' }}>{shippingAddress || 'No shipping address'}</div>
              ) : (
                <textarea rows={2} value={shippingAddress} onChange={(e) => { setShippingAddress(e.target.value); setIsDirty(true); }} placeholder="Customer shipping / site address..." style={addressTextareaStyle} />
              )}
            </div>
          </div>
        )}
      </div>

      {isMobile && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>Billing Address</label>
            {isView ? (
              <div style={{ fontSize: '0.75rem', color: '#334155' }}>{billingAddress || 'No billing address'}</div>
            ) : (
              <textarea rows={2} value={billingAddress} onChange={(e) => { setBillingAddress(e.target.value); setIsDirty(true); }} placeholder="Billing address..." style={addressTextareaStyle} />
            )}
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '0.68rem', color: '#64748b', fontWeight: 600, marginBottom: '0.15rem' }}>Shipping Address</label>
            {isView ? (
              <div style={{ fontSize: '0.75rem', color: '#334155' }}>{shippingAddress || 'No shipping address'}</div>
            ) : (
              <textarea rows={2} value={shippingAddress} onChange={(e) => { setShippingAddress(e.target.value); setIsDirty(true); }} placeholder="Shipping address..." style={addressTextareaStyle} />
            )}
          </div>
        </div>
      )}
    </>
  );
};
