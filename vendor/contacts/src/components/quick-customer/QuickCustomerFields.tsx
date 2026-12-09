import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { GstCaptchaModal } from '../gst/GstCaptchaModal';
import { QuickCustomerFieldsProps } from './QuickCustomerModal.types';

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.55rem 0.75rem',
  borderRadius: '8px',
  border: '1px solid #cbd5e1',
  fontSize: '0.875rem',
  outline: 'none',
  boxSizing: 'border-box',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#334155',
  marginBottom: '0.25rem',
};

export const QuickCustomerFields: React.FC<QuickCustomerFieldsProps> = ({
  fieldConfig,
  phone,
  setPhone,
  name,
  setName,
  address,
  setAddress,
  gstRegistered,
  setGstRegistered,
  gstin,
  setGstin,
  legalName,
  setLegalName,
  stateName,
  setStateName,
  captchaModalOpen,
  setCaptchaModalOpen,
  handleGstDetailsSuccess,
  saving,
  error,
  onClose,
  onSubmit,
}) => {
  const showName = fieldConfig?.showName !== false;
  const showPhone = fieldConfig?.showPhone !== false;
  const showAddress = fieldConfig?.showAddress !== false;
  const requirePhone = Boolean(fieldConfig?.requirePhone);
  const allowGst = fieldConfig?.allowGstCustomer !== false;

  return (
    <>
      <form onSubmit={onSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
        {error && (
          <div style={{ padding: '0.6rem 0.75rem', borderRadius: '8px', backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '0.8125rem', border: '1px solid #fecaca' }}>
            {error}
          </div>
        )}

        {(showPhone || gstRegistered) && (
          <div>
            <label style={labelStyle}>
              Phone Number {(requirePhone && !gstRegistered) ? '*' : ''}
            </label>
            <input
              type="tel"
              data-testid="pos-quick-customer-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="e.g. 9876543210"
              style={inputStyle}
              autoFocus
            />
          </div>
        )}

        {(showName || gstRegistered) && (
          <div>
            <label style={labelStyle}>{gstRegistered ? 'Contact Person Name' : 'Customer Name'}</label>
            <input
              type="text"
              data-testid="pos-quick-customer-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Sharma"
              style={inputStyle}
            />
          </div>
        )}

        {allowGst && (
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, color: '#1e293b', padding: '0.35rem 0' }}>
            <input
              type="checkbox"
              data-testid="pos-quick-customer-gst-toggle"
              checked={gstRegistered}
              onChange={(e) => setGstRegistered(e.target.checked)}
            />
            GST Registered Customer (Create Organisation + B2B Invoice)
          </label>
        )}

        {gstRegistered && (
          <div style={{ padding: '0.85rem', borderRadius: '10px', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-end' }}>
              <div style={{ flex: 1 }}>
                <label style={labelStyle}>GSTIN (15-char) *</label>
                <input
                  type="text"
                  data-testid="pos-quick-customer-gstin"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  placeholder="27ABCDE1234F1Z5"
                  maxLength={15}
                  style={inputStyle}
                />
              </div>
              <button
                type="button"
                data-testid="pos-quick-customer-captcha-btn"
                onClick={() => setCaptchaModalOpen(true)}
                disabled={gstin.trim().length !== 15}
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid #2563eb',
                  backgroundColor: '#eff6ff',
                  color: '#1d4ed8',
                  fontSize: '0.75rem',
                  fontWeight: 600,
                  cursor: gstin.trim().length === 15 ? 'pointer' : 'not-allowed',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  whiteSpace: 'nowrap',
                }}
              >
                <ShieldCheck size={14} />
                Govt Auto-Fill
              </button>
            </div>

            <div>
              <label style={labelStyle}>Business / Legal Name *</label>
              <input
                type="text"
                data-testid="pos-quick-customer-legal-name"
                value={legalName}
                onChange={(e) => setLegalName(e.target.value)}
                placeholder="e.g. Sharma Enterprises Pvt Ltd"
                style={inputStyle}
              />
            </div>

            <div>
              <label style={labelStyle}>State</label>
              <input
                type="text"
                data-testid="pos-quick-customer-state"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="e.g. Maharashtra"
                style={inputStyle}
              />
            </div>
          </div>
        )}

        {(showAddress || gstRegistered) && (
          <div>
            <label style={labelStyle}>{gstRegistered ? 'Billing Address' : 'Free-Text Address'}</label>
            <textarea
              rows={2}
              data-testid="pos-quick-customer-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House / Shop no, Street, Area, City"
              style={{ ...inputStyle, resize: 'vertical' }}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.625rem', paddingTop: '0.35rem' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '0.55rem 1rem', borderRadius: '8px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            data-testid="pos-quick-customer-save"
            disabled={saving}
            style={{
              padding: '0.55rem 1.25rem',
              borderRadius: '8px',
              border: 'none',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Save & Select Customer
          </button>
        </div>
      </form>

      {captchaModalOpen && (
        <GstCaptchaModal
          key={gstin || 'quick-gst-captcha'}
          isOpen={captchaModalOpen}
          gstin={gstin}
          onClose={() => setCaptchaModalOpen(false)}
          onSuccess={handleGstDetailsSuccess}
        />
      )}
    </>
  );
};
