import React from 'react';
import { Select, ImageUpload } from '@geeksman/core-ui';
import { contactFormStyles } from './ContactForm.styles';

interface ContactFormDesktopBasicSectionProps {
  label: string;
  isEdit: boolean;
  isView: boolean;
  codeExists: boolean;
  formData: any;
  contactTypes: any[];
  autoGenerateCode: boolean;
  handleAutoGenerateToggle?: (checked: boolean) => void;
  handleChange: (fields: any) => void;
}

export const ContactFormDesktopBasicSection: React.FC<ContactFormDesktopBasicSectionProps> = ({
  label,
  isEdit,
  isView,
  codeExists,
  formData,
  contactTypes,
  autoGenerateCode,
  handleAutoGenerateToggle,
  handleChange,
}) => {
  const { inputStyle, labelStyle, sectionDiv: sectionDivStyle, sectionTitle: sectionTitleStyle } = contactFormStyles;

  return (
    <>
      {/* Profile Photo Row */}
      <div style={contactFormStyles.photoRow}>
        <ImageUpload
          folder="contact-photos"
          label=""
          value={formData.photo ? [formData.photo] : []}
          onChange={urls => handleChange({ photo: urls[0] || '' })}
        />
        <div>
          <div style={contactFormStyles.photoLabel}>Profile Photo</div>
          <div style={contactFormStyles.photoSubtext}>Upload contact avatar or company logo</div>
        </div>
      </div>

      {/* Basic Information Grid */}
      <div style={contactFormStyles.fieldGrid}>
        <div>
          <label style={labelStyle}>Code *</label>
          <input
            type="text"
            value={autoGenerateCode ? '' : formData.code}
            onChange={e => handleChange({ code: e.target.value })}
            disabled={isView || isEdit || autoGenerateCode}
            placeholder={autoGenerateCode ? 'Auto-generated code' : `e.g. ${label.toUpperCase()}-1001`}
            style={{
              ...inputStyle,
              backgroundColor: autoGenerateCode ? '#f8fafc' : '#ffffff',
              border: codeExists ? '1px solid #ef4444' : '1px solid #cbd5e1'
            }}
          />
          {codeExists && <span style={{ color: '#ef4444', fontSize: '0.75rem' }}>Code already in use</span>}
          {!isEdit && handleAutoGenerateToggle && (
            <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: '#64748b', marginTop: '4px', cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={autoGenerateCode}
                onChange={e => handleAutoGenerateToggle(e.target.checked)}
              />
              Auto-generate Code
            </label>
          )}
        </div>

        <div>
          <label style={labelStyle}>Display Name <span style={{ color: '#ef4444' }}>*</span></label>
          <input
            type="text"
            name="display_name"
            value={formData.display_name}
            onChange={e => handleChange({ display_name: e.target.value })}
            placeholder={`e.g. ${label} Full Name`}
            required
            disabled={isView}
            style={inputStyle}
          />
        </div>

        <div>
          <label style={labelStyle}>Contact Type</label>
          <Select
            value={formData.contact_type}
            onChange={val => handleChange({ contact_type: String(val) })}
            placeholder="Select Type"
            disabled={isView}
            options={
              contactTypes.length > 0
                ? contactTypes.map((ct: any) => ({ value: ct.code, label: ct.name }))
                : [
                    { value: 'CUSTOMER', label: 'Customer' },
                    { value: 'SUPPLIER', label: 'Supplier' },
                    { value: 'VENDOR', label: 'Vendor' },
                    { value: 'STAFF', label: 'Staff' }
                  ]
            }
          />
        </div>

        <div>
          <label style={labelStyle}>Status</label>
          <Select
            value={formData.status}
            onChange={val => handleChange({ status: String(val) })}
            disabled={isView}
            options={[
              { value: 'ACTIVE', label: 'Active' },
              { value: 'INACTIVE', label: 'Inactive' }
            ]}
            placeholder="Select Status"
          />
        </div>
      </div>

      {/* Primary Communication Details */}
      <div style={sectionDivStyle}>
        <h3 style={sectionTitleStyle}>Primary Communication Details</h3>
        <div style={contactFormStyles.fieldGrid}>
          <div>
            <label style={labelStyle}>Primary Mobile / Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={e => handleChange({ phone: e.target.value })}
              placeholder="e.g. +91 9876543210"
              disabled={isView}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Mobile</label>
            <input
              type="tel"
              value={formData.mobile}
              onChange={e => handleChange({ mobile: e.target.value })}
              placeholder="e.g. +91 9876543210"
              disabled={isView}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Primary E-Mail ID</label>
            <input
              type="email"
              value={formData.email}
              onChange={e => handleChange({ email: e.target.value })}
              placeholder="e.g. contact@domain.com"
              disabled={isView}
              style={inputStyle}
            />
          </div>
        </div>
      </div>

      {/* Demographic Details */}
      <div style={sectionDivStyle}>
        <h3 style={sectionTitleStyle}>Demographic Details</h3>
        <div style={contactFormStyles.fieldGrid}>
          <div>
            <label style={labelStyle}>Gender</label>
            <Select
              value={formData.gender}
              onChange={val => handleChange({ gender: String(val) })}
              placeholder="Select Gender"
              disabled={isView}
              options={[
                { value: 'Male', label: 'Male' },
                { value: 'Female', label: 'Female' },
                { value: 'Other', label: 'Other' }
              ]}
            />
          </div>
          <div>
            <label style={labelStyle}>Date of Birth</label>
            <input
              type="date"
              value={formData.date_of_birth}
              onChange={e => handleChange({ date_of_birth: e.target.value })}
              disabled={isView}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Anniversary</label>
            <input
              type="date"
              value={formData.anniversary}
              onChange={e => handleChange({ anniversary: e.target.value })}
              disabled={isView}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Religion</label>
            <input
              type="text"
              value={formData.religion}
              onChange={e => handleChange({ religion: e.target.value })}
              placeholder="e.g. Christian, Hindu, Muslim, etc."
              disabled={isView}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Profession</label>
            <input
              type="text"
              value={formData.profession}
              onChange={e => handleChange({ profession: e.target.value })}
              placeholder="e.g. Doctor, Engineer, Artist"
              disabled={isView}
              style={inputStyle}
            />
          </div>
        </div>
      </div>
    </>
  );
};
