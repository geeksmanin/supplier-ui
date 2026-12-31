import React from 'react';
import { UserCheck, Link2 } from 'lucide-react';
import { AuthorizedContactSectionViewProps } from './useAuthorizedContactSection';
import { orgFormStyles } from '../OrganisationForm.styles';
import { ShimmerBar } from '../../common/ShimmerSkeleton';

export const AuthorizedContactSectionDesktop: React.FC<AuthorizedContactSectionViewProps> = ({
  contactPerson,
  onContactPersonChange,
  designation = '',
  onDesignationChange,
  showDesignation = false,
  mobileNo,
  onMobileNoChange,
  email,
  onEmailChange,
  disabled = false,
  errors = {},
  title = 'Authorized Contact Person & Communication',
  matchedContact,
  searching,
  handleLinkContact,
}) => {

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={orgFormStyles.sectionTitleWrap}>
        <UserCheck size={18} color="#2563EB" />
        <span style={orgFormStyles.sectionTitle}>{title}</span>
      </div>

      <div style={orgFormStyles.fieldGrid}>
        {/* Contact Person Name */}
        <div>
          <label style={orgFormStyles.labelStyle}>Contact Person Name</label>
          <input
            type="text"
            value={contactPerson}
            disabled={disabled}
            onChange={(e) => onContactPersonChange(e.target.value)}
            placeholder="e.g. Priya Sharma"
            style={{
              ...orgFormStyles.inputStyle,
              borderColor: errors.contactPerson ? '#EF4444' : '#CBD5E1',
            }}
          />
          {errors.contactPerson && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.contactPerson}</div>
          )}
        </div>

        {/* Corporate Designation (Optional) */}
        {showDesignation && onDesignationChange && (
          <div>
            <label style={orgFormStyles.labelStyle}>Corporate Designation</label>
            <input
              type="text"
              value={designation}
              disabled={disabled}
              onChange={(e) => onDesignationChange(e.target.value)}
              placeholder="e.g. Director / Head of Accounts"
              style={orgFormStyles.inputStyle}
            />
          </div>
        )}

        {/* Mobile Number with Phone-First Existing Contact Detection */}
        <div>
          <label style={orgFormStyles.labelStyle}>Primary Mobile / Phone</label>
          <input
            type="tel"
            value={mobileNo}
            maxLength={15}
            disabled={disabled}
            onChange={(e) => onMobileNoChange(e.target.value)}
            placeholder="e.g. 9876543210"
            style={{
              ...orgFormStyles.inputStyle,
              borderColor: errors.mobileNo ? '#EF4444' : '#CBD5E1',
            }}
          />
          {searching && (
            <ShimmerBar width={140} height={12} style={{ marginTop: 4 }} />
          )}
          {matchedContact && (
            <div
              style={{
                marginTop: 6,
                padding: '6px 10px',
                backgroundColor: '#ECFDF5',
                border: '1px solid #A7F3D0',
                borderRadius: 8,
                fontSize: 12,
                color: '#065F46',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '8px',
              }}
            >
              <span>
                ✨ Existing Contact Found: <strong>{matchedContact.name}</strong>
                {matchedContact.designation ? ` (${matchedContact.designation})` : ''}
              </span>
              <button
                type="button"
                onClick={handleLinkContact}
                style={{
                  padding: '3px 8px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Link2 size={12} /> Link Contact
              </button>
            </div>
          )}
          {errors.mobileNo && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.mobileNo}</div>
          )}
        </div>

        {/* Primary Email ID */}
        <div>
          <label style={orgFormStyles.labelStyle}>Primary E-Mail ID</label>
          <input
            type="email"
            value={email}
            disabled={disabled}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="e.g. contact@company.com"
            style={{
              ...orgFormStyles.inputStyle,
              borderColor: errors.email ? '#EF4444' : '#CBD5E1',
            }}
          />
          {errors.email && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.email}</div>
          )}
        </div>
      </div>
    </div>
  );
};
