import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Select, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';

const REGISTRATION_TYPE_OPTIONS = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Composition', label: 'Composition' },
  { value: 'Unregistered', label: 'Unregistered' },
  { value: 'SEZ / Overseas', label: 'SEZ / Overseas' },
];

export interface CreateOrgCommunicationSectionProps {
  phone: string;
  setPhone: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  gstin: string;
  handleGstinChange: (v: string) => void;
  regType: string;
  setRegType: (v: string) => void;
  pan: string;
  setPan: (v: string) => void;
  placeOfSupply?: string;
  setPlaceOfSupply?: (v: string) => void;
  mobile?: boolean;
}

export const CreateOrgCommunicationSection: React.FC<CreateOrgCommunicationSectionProps> = ({
  phone,
  setPhone,
  email,
  setEmail,
  gstin,
  handleGstinChange,
  regType,
  setRegType,
  pan,
  setPan,
  placeOfSupply = '',
  setPlaceOfSupply,
  mobile = false,
}) => {
  return (
    <div className="business-create-section">
      <div className="business-section-title">
        <ShieldCheck size={16} color="var(--primary, #008069)" />
        <span>2. Primary Communication &amp; Statutory Information</span>
      </div>

      <div className={mobile ? undefined : 'business-form-grid-2'} style={{ marginBottom: 12 }}>
        <div className="business-field-group">
          <label className="business-field-label">Primary Mobile / Phone</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="e.g. +91 9876543210"
            className="business-field-input"
          />
        </div>

        <div className="business-field-group">
          <label className="business-field-label">Primary E-Mail ID</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. contact@company.com"
            className="business-field-input"
          />
        </div>
      </div>

      <div className={mobile ? undefined : 'business-form-grid-3'}>
        <div className="business-field-group">
          <label className="business-field-label">GST No. (Statutory)</label>
          <input
            type="text"
            value={gstin}
            onChange={(e) => handleGstinChange(e.target.value)}
            placeholder="e.g. 07AAAAA0000A1Z5"
            className="business-field-input"
          />
        </div>

        <div className="business-field-group">
          <label className="business-field-label">Registration Type</label>
          <Select
            options={REGISTRATION_TYPE_OPTIONS}
            value={regType}
            onChange={(val) => setRegType(Array.isArray(val) ? val[0] : val)}
          />
        </div>

        <div className="business-field-group">
          <label className="business-field-label">PAN No.</label>
          <input
            type="text"
            value={pan}
            onChange={(e) => setPan(e.target.value.toUpperCase())}
            placeholder="e.g. AAAAA0000A"
            maxLength={10}
            className="business-field-input"
            style={{ textTransform: 'uppercase' }}
          />
        </div>

        {setPlaceOfSupply && (
          <div className="business-field-group">
            <label className="business-field-label">Place of Supply (POS)</label>
            <Select
              options={INDIAN_STATES_GST_OPTIONS}
              value={placeOfSupply}
              onChange={(val) => setPlaceOfSupply(Array.isArray(val) ? val[0] : val)}
            />
          </div>
        )}
      </div>
    </div>
  );
};
