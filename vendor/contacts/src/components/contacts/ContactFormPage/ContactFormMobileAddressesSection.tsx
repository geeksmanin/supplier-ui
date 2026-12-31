import React from 'react';
import { Button, Select, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormMobileAddressesSectionProps {
  formData: any;
  isView: boolean;
  inputStyle: React.CSSProperties;
  handleChange: (fields: any) => void;
  handleMobileAddressPincodeChange: (idx: number, pinValue: string) => void;
}

export const ContactFormMobileAddressesSection: React.FC<ContactFormMobileAddressesSectionProps> = ({
  formData,
  isView,
  inputStyle,
  handleChange,
  handleMobileAddressPincodeChange,
}) => (
  <div style={contactFormStyles.mobileCard}>
    <div style={contactFormStyles.mobileBetweenHeader}>
      <h3 style={contactFormStyles.mobileSectionTitle}>Address Details</h3>
      {!isView && (
        <Button
          type="button"
          variant="secondary"
          onClick={() => {
            const newAddr = { type: 'BILLING', address_line1: '', address_line2: '', district: '', city: '', state: '', postal_code: '', is_default: false };
            handleChange({ addresses: [...formData.addresses, newAddr] });
          }}
          style={contactFormStyles.addMoreBtn}
        >
          + Add Address
        </Button>
      )}
    </div>

    {formData.addresses.map((addr: any, idx: number) => (
      <div key={addr.id || idx} style={contactFormStyles.mobileSubCard}>
        <Select
          value={addr.type}
          onChange={val => {
            const updated = [...formData.addresses];
            updated[idx].type = String(val);
            handleChange({ addresses: updated });
          }}
          options={[
            { value: 'BILLING', label: 'Billing' },
            { value: 'SHIPPING', label: 'Shipping' },
            { value: 'REGISTERED', label: 'Registered' },
            { value: 'BRANCH', label: 'Branch' }
          ]}
          disabled={isView}
        />
        <div style={contactFormStyles.mobilePinStateCol}>
          <input
            type="text"
            placeholder="Pincode"
            maxLength={6}
            value={addr.postal_code || ''}
            onChange={e => handleMobileAddressPincodeChange(idx, e.target.value)}
            style={inputStyle}
            disabled={isView}
          />
          <div style={{ minWidth: 0 }}>
            <Select
              placeholder="State"
              options={INDIAN_STATES_GST_OPTIONS}
              value={addr.state}
              onChange={val => {
                const updated = [...formData.addresses];
                updated[idx].state = Array.isArray(val) ? val[0] : val;
                handleChange({ addresses: updated });
              }}
              disabled={isView}
            />
          </div>
        </div>
        <div style={contactFormStyles.mobileTwoCol}>
          <input
            type="text"
            placeholder="District"
            value={addr.district || ''}
            onChange={e => {
              const updated = [...formData.addresses];
              updated[idx].district = e.target.value;
              handleChange({ addresses: updated });
            }}
            style={inputStyle}
            disabled={isView}
          />
          <input
            type="text"
            placeholder="City"
            value={addr.city}
            onChange={e => {
              const updated = [...formData.addresses];
              updated[idx].city = e.target.value;
              handleChange({ addresses: updated });
            }}
            style={inputStyle}
            disabled={isView}
          />
        </div>
        <input
          type="text"
          placeholder="Area / Locality"
          value={addr.address_line2 || ''}
          onChange={e => {
            const updated = [...formData.addresses];
            updated[idx].address_line2 = e.target.value;
            handleChange({ addresses: updated });
          }}
          style={inputStyle}
          disabled={isView}
        />
        <input
          type="text"
          placeholder="Address Line 1"
          value={addr.address_line1}
          onChange={e => {
            const updated = [...formData.addresses];
            updated[idx].address_line1 = e.target.value;
            handleChange({ addresses: updated });
          }}
          style={inputStyle}
          disabled={isView}
        />
      </div>
    ))}
  </div>
);
