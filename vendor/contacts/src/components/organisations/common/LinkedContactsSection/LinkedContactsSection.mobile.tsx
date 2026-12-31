import React from 'react';
import { Users, Plus, Trash2, Link2, Search } from 'lucide-react';
import { LinkedContactsSectionViewProps } from './useLinkedContactsSection';

export const LinkedContactsSectionMobile: React.FC<LinkedContactsSectionViewProps> = ({
  contacts,
  disabled,
  title,
  hasPhoneSearch,
  hasTenantSearch,
  tenantSearchQuery,
  setTenantSearchQuery,
  tenantSearchResults,
  searchingTenant,
  handleLinkTenantContact,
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
  handleApplyPhoneMatch,
  handleAddContact,
  handleRemoveContact,
  handleTogglePrimary,
}) => {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: 12 }}>
        <Users size={18} color="#2563EB" />
        <span style={{ fontSize: 15, fontWeight: 700, color: '#0F172A' }}>
          {title} ({contacts.length})
        </span>
      </div>

      {/* Tenant-wide Search & Direct Link (Staff/Admin only; omitted on Customer Portal) */}
      {hasTenantSearch && (
        <div style={{ position: 'relative', marginBottom: 12 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: '#FFFFFF',
              border: '1.5px solid #CBD5E1',
              borderRadius: 8,
              padding: '0 12px',
              height: 44,
            }}
          >
            <Search size={16} color="#64748B" />
            <input
              type="text"
              data-testid="tenant-contact-search-input"
              value={tenantSearchQuery}
              onChange={(e) => setTenantSearchQuery(e.target.value)}
              placeholder="Search tenant contacts to link..."
              disabled={disabled}
              style={{
                flex: 1,
                border: 'none',
                outline: 'none',
                fontSize: 13.5,
                backgroundColor: 'transparent',
                color: '#0F172A',
              }}
            />
          </div>
          {tenantSearchQuery.trim().length >= 2 && !searchingTenant && (
            <div
              data-testid="tenant-contact-search-results"
              style={{
                marginTop: 6,
                backgroundColor: '#FFFFFF',
                border: '1px solid #CBD5E1',
                borderRadius: 8,
                boxShadow: '0 8px 20px rgba(15, 23, 42, 0.1)',
                maxHeight: 200,
                overflowY: 'auto',
              }}
            >
              {tenantSearchResults.length === 0 ? (
                <div style={{ padding: '10px 12px', fontSize: 12.5, color: '#64748B' }}>
                  No matching contacts found in tenant.
                </div>
              ) : (
                tenantSearchResults.map((item: any) => {
                  const displayName =
                    item.display_name ||
                    `${item.first_name || ''} ${item.last_name || ''}`.trim() ||
                    item.name ||
                    'Contact';
                  return (
                    <button
                      key={item.id}
                      type="button"
                      data-testid={`tenant-contact-option-${item.id}`}
                      onClick={() => handleLinkTenantContact(item)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: '10px 12px',
                        border: 'none',
                        borderBottom: '1px solid #F1F5F9',
                        backgroundColor: '#FFFFFF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                      }}
                    >
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: '#0F172A' }}>{displayName}</div>
                        <div style={{ fontSize: 11.5, color: '#64748B' }}>
                          {[item.mobile || item.phone, item.email].filter(Boolean).join(' • ')}
                        </div>
                      </div>
                      <Link2 size={14} color="#2563EB" />
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Mobile Entry Form */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          border: '1px solid #E2E8F0',
          borderRadius: 12,
          padding: '14px',
          marginBottom: 14,
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            {hasPhoneSearch ? 'Mobile Number (10-digit lookup)' : 'Direct Phone'}
          </label>
          <input
            type="tel"
            value={draftPhone}
            onChange={(e) => setDraftPhone(e.target.value)}
            placeholder={hasPhoneSearch ? 'Enter 10-digit mobile number' : 'e.g. 9876543210'}
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Contact Name *
          </label>
          <input
            type="text"
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            placeholder="e.g. Priya Sharma"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Corporate Designation
          </label>
          <input
            type="text"
            value={draftDesignation}
            onChange={(e) => setDraftDesignation(e.target.value)}
            placeholder="e.g. Director"
            disabled={disabled}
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

        {phoneMatch && (
          <div
            style={{
              padding: '8px 10px',
              backgroundColor: '#ECFDF5',
              border: '1px solid #A7F3D0',
              borderRadius: 8,
              fontSize: 12,
              color: '#065F46',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span>
              Matched: <strong>{phoneMatch.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleApplyPhoneMatch}
              style={{
                padding: '4px 8px',
                borderRadius: 6,
                border: '1px solid #059669',
                backgroundColor: '#FFFFFF',
                color: '#059669',
                fontSize: 11,
                fontWeight: 600,
              }}
            >
              <Link2 size={12} /> Re-apply
            </button>
          </div>
        )}

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Department (Optional)
          </label>
          <input
            type="text"
            value={draftDepartment}
            onChange={(e) => setDraftDepartment(e.target.value)}
            placeholder="e.g. Finance / Logistics"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Direct Email
          </label>
          <input
            type="email"
            value={draftEmail}
            onChange={(e) => setDraftEmail(e.target.value)}
            placeholder="e.g. priya@company.com"
            disabled={disabled}
            style={{
              width: '100%',
              height: 44,
              padding: '0 12px',
              fontSize: 13.5,
              borderRadius: 8,
              border: '1.5px solid #CBD5E1',
              backgroundColor: '#FFFFFF',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600 }}>
            <input
              type="checkbox"
              checked={draftIsPrimary}
              onChange={(e) => setDraftIsPrimary(e.target.checked)}
              disabled={disabled}
              style={{ width: 18, height: 18 }}
            />
            Primary POC
          </label>

          <button
            type="button"
            onClick={handleAddContact}
            disabled={disabled}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '10px 18px',
              borderRadius: 8,
              border: 'none',
              backgroundColor: '#2563EB',
              color: '#FFFFFF',
              fontSize: '13.5px',
              fontWeight: 700,
              cursor: disabled ? 'not-allowed' : 'pointer',
            }}
          >
            <Plus size={16} /> Add Contact
          </button>
        </div>
      </div>

      {/* Mobile Cards List */}
      {contacts.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {contacts.map((c, idx) => (
            <div
              key={c.id || idx}
              style={{
                backgroundColor: '#FFFFFF',
                border: '1px solid #E2E8F0',
                borderRadius: 10,
                padding: '12px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#0F172A' }}>{c.name}</div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                    {c.designation || 'Key Contact'} {c.department ? `• ${c.department}` : ''}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveContact(idx)}
                  disabled={disabled}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: '4px',
                    color: '#EF4444',
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </div>

              {(c.phone || c.email) && (
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 6 }}>
                  {c.phone} {c.phone && c.email ? ' • ' : ''} {c.email}
                </div>
              )}

              <div style={{ marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => handleTogglePrimary(idx)}
                  disabled={disabled}
                  style={{
                    padding: '4px 10px',
                    borderRadius: 6,
                    border: 'none',
                    fontSize: '11px',
                    fontWeight: 600,
                    backgroundColor: c.is_primary ? '#DCFCE7' : '#F1F5F9',
                    color: c.is_primary ? '#15803D' : '#64748B',
                  }}
                >
                  {c.is_primary ? '★ Primary POC' : 'Set Primary'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div
          style={{
            padding: '14px',
            borderRadius: 10,
            border: '1px dashed #CBD5E1',
            textAlign: 'center',
            color: '#64748B',
            fontSize: '12px',
          }}
        >
          No contacts linked yet.
        </div>
      )}
    </div>
  );
};
