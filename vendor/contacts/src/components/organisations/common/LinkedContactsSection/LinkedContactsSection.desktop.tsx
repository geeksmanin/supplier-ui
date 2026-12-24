import React from 'react';
import { Users, Plus, Trash2, CheckCircle2, Link2 } from 'lucide-react';
import { LinkedContactsSectionViewProps } from './useLinkedContactsSection';
import { orgFormStyles } from '../../OrganisationForm.styles';

export const LinkedContactsSectionDesktop: React.FC<LinkedContactsSectionViewProps> = ({
  contacts,
  disabled,
  title,
  hasPhoneSearch,
  draftName,
  setDraftName,
  draftDesignation,
  setDraftDesignation,
  draftDepartment,
  setDraftDepartment,
  draftPhone,
  setDraftPhone,
  draftEmail,
  setDraftEmail,
  draftIsPrimary,
  setDraftIsPrimary,
  phoneMatch,
  searchingPhone,
  handleApplyPhoneMatch,
  handleAddContact,
  handleRemoveContact,
  handleTogglePrimary,
}) => {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={orgFormStyles.sectionTitleWrap}>
        <Users size={18} color="#2563EB" />
        <span style={orgFormStyles.sectionTitle}>
          {title} ({contacts.length})
        </span>
      </div>

      {/* Entry Bar */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '16px',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
            alignItems: 'flex-end',
          }}
        >
          {/* Phone with Auto-Check (First for Phone-First Linking) */}
          <div>
            <label style={orgFormStyles.labelStyle}>
              {hasPhoneSearch ? 'Mobile Number (10-digit lookup)' : 'Direct Phone'}
            </label>
            <input
              type="tel"
              value={draftPhone}
              onChange={(e) => setDraftPhone(e.target.value)}
              placeholder={hasPhoneSearch ? 'Enter 10-digit mobile number' : 'e.g. 9876543210'}
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Contact Person Name */}
          <div>
            <label style={orgFormStyles.labelStyle}>Contact Person Name *</label>
            <input
              type="text"
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Corporate Designation */}
          <div>
            <label style={orgFormStyles.labelStyle}>Corporate Designation</label>
            <input
              type="text"
              value={draftDesignation}
              onChange={(e) => setDraftDesignation(e.target.value)}
              placeholder="e.g. Director / Head of Accounts"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Department */}
          <div>
            <label style={orgFormStyles.labelStyle}>Department (Optional)</label>
            <input
              type="text"
              value={draftDepartment}
              onChange={(e) => setDraftDepartment(e.target.value)}
              placeholder="e.g. Finance / Logistics"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Direct Email */}
          <div>
            <label style={orgFormStyles.labelStyle}>Direct Email</label>
            <input
              type="email"
              value={draftEmail}
              onChange={(e) => setDraftEmail(e.target.value)}
              placeholder="e.g. priya@company.com"
              disabled={disabled}
              style={orgFormStyles.inputStyle}
            />
          </div>

          {/* Primary Checkbox & Add Button */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <label
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '13px',
                fontWeight: 600,
                color: '#334155',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <input
                type="checkbox"
                checked={draftIsPrimary}
                onChange={(e) => setDraftIsPrimary(e.target.checked)}
                disabled={disabled}
              />
              Primary
            </label>

            <button
              type="button"
              onClick={handleAddContact}
              disabled={disabled}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '9px 16px',
                borderRadius: 8,
                border: 'none',
                backgroundColor: '#2563EB',
                color: '#FFFFFF',
                fontSize: '13px',
                fontWeight: 600,
                cursor: disabled ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              <Plus size={15} /> Add Contact
            </button>
          </div>
        </div>

        {/* Phone Match Banner */}
        {searchingPhone && (
          <div
            className="animate-pulse"
            aria-busy="true"
            style={{
              marginTop: 8,
              height: 36,
              borderRadius: 8,
              backgroundColor: 'var(--bg-subtle, #E2E8F0)',
            }}
          />
        )}

        {phoneMatch && (
          <div
            style={{
              marginTop: 10,
              padding: '10px 14px',
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              borderRadius: 8,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '13px', color: '#065F46' }}>
              <CheckCircle2 size={16} color="#059669" />
              <span>
                Registered user matched: <strong>{phoneMatch.name}</strong> ({phoneMatch.phone})
                {phoneMatch.email ? ` • ${phoneMatch.email}` : ''}
              </span>
            </div>
            <button
              type="button"
              onClick={handleApplyPhoneMatch}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 6,
                border: '1px solid #059669',
                backgroundColor: '#FFFFFF',
                color: '#059669',
                fontSize: '12px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Link2 size={13} /> Re-apply Details
            </button>
          </div>
        )}
      </div>

      {/* Linked Contacts List */}
      {contacts.length > 0 ? (
        <div
          style={{
            border: '1px solid #E2E8F0',
            borderRadius: 10,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
          }}
        >
          {contacts.map((c, idx) => (
            <div
              key={c.id || idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '10px 14px',
                borderBottom: idx === contacts.length - 1 ? 'none' : '1px solid #F1F5F9',
                fontSize: '13px',
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 600, color: '#1E293B' }}>{c.name}</div>
                <div style={{ fontSize: '12px', color: '#64748B', marginTop: 2 }}>
                  {c.designation || 'Key Contact'}
                  {c.department ? ` • ${c.department}` : ''}
                  {c.phone ? ` • ${c.phone}` : ''}
                  {c.email ? ` • ${c.email}` : ''}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                <button
                  type="button"
                  onClick={() => handleTogglePrimary(idx)}
                  disabled={disabled}
                  style={{
                    padding: '3px 9px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '11px',
                    fontWeight: 600,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    backgroundColor: c.is_primary ? '#DCFCE7' : '#F1F5F9',
                    color: c.is_primary ? '#15803D' : '#64748B',
                  }}
                >
                  {c.is_primary ? '★ Primary POC' : 'Set Primary'}
                </button>

                <button
                  type="button"
                  onClick={() => handleRemoveContact(idx)}
                  disabled={disabled}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    color: '#EF4444',
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                  }}
                  title="Remove Contact"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            padding: '16px',
            borderRadius: 10,
            border: '1px dashed #CBD5E1',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '13px',
          }}
        >
          No additional contact persons linked yet. Add key personnel, department heads, or accounts in-charge above.
        </div>
      )}
    </div>
  );
};
