import React from 'react';
import {
  Building2,
  FileText,
  FileCheck,
  MapPin,
  User,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  Star,
  Camera,
  Loader2,
} from 'lucide-react';
import { Select, resolveMediaUrl } from '@geeksman/core-ui';
import { UnifiedOrganisationCardProps } from './UnifiedOrganisationCard';
import { UnifiedOrganisationCardDocumentsSection } from './UnifiedOrganisationCardDocumentsSection';
import {
  UNIFIED_CONSTITUTION_OPTIONS as CONSTITUTION_OPTIONS,
  type UseUnifiedOrganisationCardReturn,
} from './useUnifiedOrganisationCard';
import '../BusinessWorkspace/BusinessWorkspace.css';

export const UnifiedOrganisationCardMobileView: React.FC<
  UnifiedOrganisationCardProps & { state: UseUnifiedOrganisationCardReturn }
> = ({ business, isEditing = false, onSetPrimary, state: card }) => {
  const {
    safeAddresses,
    safeContacts,
    safeBankAccounts,
    safeDocuments,
    primaryAddress,
    primaryContact,
    primaryBank,
    name,
    setName,
    tradeName,
    setTradeName,
    constitution,
    setConstitution,
    gstin,
    setGstin,
    pan,
    setPan,
    logo,
    setLogo,
    uploadingLogo,
    handleLogoUpload,
    addressLine1,
    setAddressLine1,
    city,
    setCity,
    state,
    setState,
    pincode,
    setPincode,
    pocName,
    setPocName,
    pocPhone,
    setPocPhone,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    ifscCode,
    setIfscCode,
    handleFormSubmit,
  } = card;

  const initialContactName =
    primaryContact?.first_name || (primaryContact as any)?.name || business.primary_contact_name || '';
  const initialContactPhone =
    primaryContact?.phone_number || (primaryContact as any)?.phone || business.primary_contact_phone || '';
  const initialContactEmail = primaryContact?.email || business.primary_contact_email || '';
  const initialBankName = primaryBank?.bank_name || '';
  const initialAccountNumber = primaryBank?.account_number || '';
  const initialIfscCode = primaryBank?.ifsc_code || '';

  if (isEditing) {
    return (
      <div className="business-unified-master-card" style={{ padding: 14 }}>
        <form id="unified-org-edit-form" onSubmit={handleFormSubmit}>
          <div className="business-master-section">
            <div className="business-section-title">
              <Building2 size={16} color="var(--primary, #008069)" />
              <span>Identity</span>
            </div>

            {/* Logo Uploader */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, padding: '10px 12px', backgroundColor: 'var(--bg-subtle)', borderRadius: 10, border: '1px solid var(--border-color)' }}>
              <div style={{ position: 'relative', width: 48, height: 48, flexShrink: 0 }}>
                {logo ? (
                  <img
                    src={resolveMediaUrl(logo)}
                    alt="Logo"
                    style={{ width: 48, height: 48, borderRadius: 10, objectFit: 'contain', backgroundColor: 'var(--bg-card, white)', border: '1px solid var(--border-color)', padding: 2 }}
                  />
                ) : (
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 10,
                      border: '1.5px dashed var(--border-color)',
                      backgroundColor: 'var(--bg-card, white)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <Building2 size={20} />
                  </div>
                )}
                {uploadingLogo && (
                  <div
                    style={{
                      position: 'absolute',
                      inset: 0,
                      backgroundColor: 'rgba(255,255,255,0.75)',
                      borderRadius: 10,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Loader2 size={16} className="animate-spin" color="var(--primary, #008069)" />
                  </div>
                )}
              </div>

              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>
                  Logo <span style={{ fontSize: 10, fontWeight: 400, color: 'var(--text-muted)' }}>(Optional)</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <label
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 8px',
                      fontSize: 11,
                      fontWeight: 600,
                      borderRadius: 6,
                      border: '1px solid var(--border-color)',
                      backgroundColor: 'var(--bg-card, white)',
                      cursor: uploadingLogo ? 'wait' : 'pointer',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <Camera size={12} />
                    {logo ? 'Change' : 'Upload'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                      style={{ display: 'none' }}
                    />
                  </label>
                  {logo && (
                    <button
                      type="button"
                      onClick={() => setLogo('')}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'var(--color-danger, red)',
                        fontSize: 11,
                        fontWeight: 500,
                        cursor: 'pointer',
                        padding: '2px 4px',
                      }}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Legal Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="business-field-input"
              />
            </div>
            <div className="business-field-group" style={{ marginTop: 8 }}>
              <label className="business-field-label">Trade Name</label>
              <input
                type="text"
                value={tradeName}
                onChange={(e) => setTradeName(e.target.value)}
                className="business-field-input"
              />
            </div>
            <div className="business-field-group" style={{ marginTop: 8 }}>
              <label className="business-field-label">Constitution</label>
              <Select
                value={constitution}
                options={CONSTITUTION_OPTIONS}
                onChange={(val: any) => setConstitution(String(val))}
              />
            </div>
          </div>

          <div className="business-master-section">
            <div className="business-section-title">
              <FileText size={16} color="var(--primary, #008069)" />
              <span>Statutory / Tax</span>
            </div>
            <div className="business-field-group">
              <label className="business-field-label">GSTIN</label>
              <input
                type="text"
                maxLength={15}
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="business-field-input"
              />
            </div>
            <div className="business-field-group" style={{ marginTop: 8 }}>
              <label className="business-field-label">PAN</label>
              <input
                type="text"
                maxLength={10}
                value={pan}
                onChange={(e) => setPan(e.target.value.toUpperCase())}
                className="business-field-input"
              />
            </div>
          </div>

          <div className="business-master-section">
            <div className="business-section-title">
              <MapPin size={16} color="var(--primary, #008069)" />
              <span>Address</span>
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Address Line</label>
              <input
                type="text"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="business-field-input"
              />
            </div>
            <div className="business-field-group" style={{ marginTop: 8 }}>
              <label className="business-field-label">City / State / PIN</label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="business-field-input"
                />
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="PIN"
                  maxLength={6}
                  className="business-field-input"
                />
              </div>
            </div>
          </div>

          <div className="business-master-section" style={{ borderBottom: 'none' }}>
            <div className="business-section-title">
              <User size={16} color="var(--primary, #008069)" />
              <span>Contact Person</span>
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Name</label>
              <input
                type="text"
                value={pocName}
                onChange={(e) => setPocName(e.target.value)}
                className="business-field-input"
              />
            </div>
            <div className="business-field-group" style={{ marginTop: 8 }}>
              <label className="business-field-label">Phone</label>
              <input
                type="tel"
                value={pocPhone}
                onChange={(e) => setPocPhone(e.target.value)}
                className="business-field-input"
              />
            </div>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="business-unified-master-card" style={{ padding: 14 }}>
      <div className="business-master-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {(business.logo_url || business.logo) ? (
            <img
              src={resolveMediaUrl(business.logo_url || business.logo)}
              alt={business.name}
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                objectFit: 'contain',
                backgroundColor: 'var(--bg-card, white)',
                border: business.is_primary ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                padding: 2,
                flexShrink: 0,
              }}
            />
          ) : (
            <div className={`business-avatar-badge ${business.is_primary ? 'primary' : ''}`}>
              {business.name ? business.name.charAt(0).toUpperCase() : 'B'}
            </div>
          )}
          <div>
            <div className="business-ribbon-title" style={{ fontSize: 16 }}>
              <span>{business.name || business.trade_name}</span>
              <ShieldCheck size={16} color="var(--primary, #008069)" />
            </div>
            <div className="business-ribbon-sub">
              {business.constitution || ''}
            </div>
          </div>
        </div>

        <div>
          {business.is_primary ? (
            <span className="business-pill-badge primary">Primary</span>
          ) : null}
        </div>
      </div>

      <div className="business-master-section">
        <div className="business-section-title">
          <FileText size={16} color="var(--primary, #008069)" />
          <span>Statutory Details</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div className="business-view-field">
            <span className="business-field-label">GSTIN</span>
            <div className="business-view-value">
              {business.gstin ? (
                <span className="business-pill-badge gst">{business.gstin}</span>
              ) : (
                'Unregistered'
              )}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">PAN</span>
            <div className="business-view-value">
              {business.pan || (business.gstin && business.gstin.length === 15 ? business.gstin.substring(2, 12) : '—')}
            </div>
          </div>
        </div>
      </div>

      <div className="business-master-section">
        <div className="business-section-title">
          <MapPin size={16} color="var(--primary, #008069)" />
          <span>Registered Office Address</span>
        </div>
        <div className="business-view-value">
          {primaryAddress ? (
            <>
              <div>{primaryAddress.address_line1}</div>
              {primaryAddress.address_line2 && (
                <div>{primaryAddress.address_line2}</div>
              )}
              <div className="business-text-muted">
                {[primaryAddress.city, primaryAddress.district, primaryAddress.state, primaryAddress.postal_code].filter(Boolean).join(', ')}
              </div>
            </>
          ) : (
            'No registered address set'
          )}
          {safeAddresses.length > 1 && (
            <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span className="business-field-label" style={{ fontSize: 11, fontWeight: 600 }}>
                Additional Addresses ({safeAddresses.length - 1})
              </span>
              {safeAddresses.filter(a => a !== primaryAddress).map((addr, idx) => (
                <div key={addr.id || idx} className="business-text-muted" style={{ fontSize: 11 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>[{addr.type || 'BRANCH'}]:</span> {addr.address_line1}, {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="business-master-section">
        <div className="business-section-title">
          <User size={16} color="var(--primary, #008069)" />
          <span>Primary Contact</span>
        </div>
        <div className="business-view-value">
          {initialContactName || initialContactPhone ? (
            <div>
              <div style={{ fontWeight: 600 }}>{initialContactName || '—'}</div>
              <div className="business-text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                {[initialContactPhone, initialContactEmail].filter(Boolean).join(' • ')}
              </div>
            </div>
          ) : (
            'No primary contact specified'
          )}
        </div>
      </div>

      <div className="business-master-section">
        <div className="business-section-title">
          <CreditCard size={16} color="var(--primary, #008069)" />
          <span>Settlement Bank Account</span>
        </div>
        <div className="business-view-value">
          {initialBankName || initialAccountNumber ? (
            <div>
              <div style={{ fontWeight: 600 }}>{initialBankName}</div>
              <div className="business-text-muted" style={{ fontSize: 12, marginTop: 2 }}>
                {initialAccountNumber ? `•••• •••• ${initialAccountNumber.slice(-4)}` : '—'}
                {initialIfscCode ? ` (${initialIfscCode})` : ''}
              </div>
            </div>
          ) : (
            'No bank account specified'
          )}
        </div>
      </div>

      <UnifiedOrganisationCardDocumentsSection documents={safeDocuments} />
    </div>
  );
};
