import React from 'react';
import { UserCheck, Link2 } from 'lucide-react';
import { AuthorizedContactSectionViewProps } from './useAuthorizedContactSection';
import { ShimmerBar } from '../../common/ShimmerSkeleton';

export const AuthorizedContactSectionMobile: React.FC<AuthorizedContactSectionViewProps> = ({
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
    <div style={{ marginBottom: 16 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          marginBottom: 12,
          paddingBottom: 6,
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <UserCheck size={16} color="#2563EB" />
        <span style={{ fontWeight: 700, fontSize: 13.5, color: '#1E293B' }}>{title}</span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {/* Contact Person Name */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Contact Person Name
          </label>
          <input
            type="text"
            value={contactPerson}
            disabled={disabled}
            onChange={(e) => onContactPersonChange(e.target.value)}
            placeholder="e.g. Priya Sharma"
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: `1.5px solid ${errors.contactPerson ? '#EF4444' : '#CBD5E1'}`,
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
          {errors.contactPerson && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.contactPerson}</div>
          )}
        </div>

        {/* Corporate Designation (Optional) */}
        {showDesignation && onDesignationChange && (
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
              Corporate Designation
            </label>
            <input
              type="text"
              value={designation}
              disabled={disabled}
              onChange={(e) => onDesignationChange(e.target.value)}
              placeholder="e.g. Director / Head of Accounts"
              style={{
                width: '100%',
                height: 44,
                padding: '0 12px',
                fontSize: 13.5,
                borderRadius: 8,
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                boxSizing: 'border-box',
              }}
            />
          </div>
        )}

        {/* Mobile Number */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Primary Mobile / Phone
          </label>
          <input
            type="tel"
            value={mobileNo}
            maxLength={15}
            disabled={disabled}
            onChange={(e) => onMobileNoChange(e.target.value)}
            placeholder="e.g. 9876543210"
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: `1.5px solid ${errors.mobileNo ? '#EF4444' : '#CBD5E1'}`,
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
          {searching && (
            <ShimmerBar width={140} height={12} style={{ marginTop: 4 }} />
          )}
          {matchedContact && (
            <div
              style={{
                marginTop: 6,
                padding: '8px 10px',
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
                ✨ Found: <strong>{matchedContact.name}</strong>
              </span>
              <button
                type="button"
                onClick={handleLinkContact}
                style={{
                  padding: '4px 10px',
                  backgroundColor: '#059669',
                  color: '#FFFFFF',
                  border: 'none',
                  borderRadius: 4,
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                }}
              >
                <Link2 size={12} /> Link
              </button>
            </div>
          )}
          {errors.mobileNo && (
            <div style={{ fontSize: 11, color: '#EF4444', marginTop: 2 }}>{errors.mobileNo}</div>
          )}
        </div>

        {/* Primary Email ID */}
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Primary E-Mail ID
          </label>
          <input
            type="email"
            value={email}
            disabled={disabled}
            onChange={(e) => onEmailChange(e.target.value)}
            placeholder="e.g. contact@company.com"
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: `1.5px solid ${errors.email ? '#EF4444' : '#CBD5E1'}`,
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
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
