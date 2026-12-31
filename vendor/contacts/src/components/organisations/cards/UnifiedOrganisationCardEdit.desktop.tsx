import React from 'react';
import {
  Building2,
  FileText,
  MapPin,
  User,
  CreditCard,
  Camera,
  Loader2,
} from 'lucide-react';
import { Select, resolveMediaUrl } from '@geeksman/core-ui';
import {
  UNIFIED_CONSTITUTION_OPTIONS,
  type UseUnifiedOrganisationCardReturn,
} from './useUnifiedOrganisationCard';

export const UnifiedOrganisationCardEditDesktop: React.FC<{
  state: UseUnifiedOrganisationCardReturn;
}> = ({ state: card }) => {
  const {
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
    pocEmail,
    setPocEmail,
    bankName,
    setBankName,
    accountNumber,
    setAccountNumber,
    ifscCode,
    setIfscCode,
    handleFormSubmit,
  } = card;

  return (
    <div className="business-unified-master-card">
      <form id="unified-org-edit-form" onSubmit={handleFormSubmit}>
        <div className="business-master-section">
          <div className="business-section-title">
            <Building2 size={16} color="var(--primary, #008069)" />
            <span>1. Legal Business Identity</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16, padding: '12px 16px', backgroundColor: 'var(--bg-subtle)', borderRadius: 12, border: '1px solid var(--border-color)' }}>
            <div style={{ position: 'relative', width: 56, height: 56, flexShrink: 0 }}>
              {logo ? (
                <img
                  src={resolveMediaUrl(logo)}
                  alt="Logo"
                  style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'contain', backgroundColor: 'var(--bg-card, white)', border: '1px solid var(--border-color)', padding: 2 }}
                />
              ) : (
                <div
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    border: '1.5px dashed var(--border-color)',
                    backgroundColor: 'var(--bg-card, white)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-muted)',
                  }}
                >
                  <Building2 size={24} />
                </div>
              )}
              {uploadingLogo && (
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(255,255,255,0.75)',
                    borderRadius: 12,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Loader2 size={18} className="animate-spin" color="var(--primary, #008069)" />
                </div>
              )}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 4 }}>
                Company Logo <span style={{ fontSize: 11, fontWeight: 400, color: 'var(--text-muted)' }}>(Optional)</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <label
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 10px',
                    fontSize: 12,
                    fontWeight: 600,
                    borderRadius: 6,
                    border: '1px solid var(--border-color)',
                    backgroundColor: 'var(--bg-card, white)',
                    cursor: uploadingLogo ? 'wait' : 'pointer',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <Camera size={13} />
                  {logo ? 'Change Logo' : 'Upload Logo'}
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
                      fontSize: 12,
                      fontWeight: 500,
                      cursor: 'pointer',
                      padding: '4px 6px',
                    }}
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="business-form-grid-3">
            <div className="business-field-group">
              <label className="business-field-label">Legal Entity Name *</label>
              <input type="text" required id="edit-org-name-input" value={name} onChange={(e) => setName(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Trade / Brand Name</label>
              <input type="text" id="edit-org-trade-name-input" value={tradeName} onChange={(e) => setTradeName(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Constitution</label>
              <Select value={constitution} options={UNIFIED_CONSTITUTION_OPTIONS} onChange={(val: any) => setConstitution(String(val))} />
            </div>
          </div>
        </div>

        <div className="business-master-section">
          <div className="business-section-title">
            <FileText size={16} color="var(--primary, #008069)" />
            <span>2. Statutory &amp; Tax Identification</span>
          </div>
          <div className="business-form-grid-2">
            <div className="business-field-group">
              <label className="business-field-label">GSTIN (15 Digits)</label>
              <input type="text" id="edit-org-gstin-input" maxLength={15} value={gstin} onChange={(e) => setGstin(e.target.value.toUpperCase())} className="business-field-input" style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }} />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">PAN Number</label>
              <input type="text" id="edit-org-pan-input" maxLength={10} value={pan} onChange={(e) => setPan(e.target.value.toUpperCase())} className="business-field-input" style={{ textTransform: 'uppercase' }} />
            </div>
          </div>
        </div>

        <div className="business-master-section">
          <div className="business-section-title">
            <MapPin size={16} color="var(--primary, #008069)" />
            <span>3. Registered Office Address</span>
          </div>
          <div className="business-field-group" style={{ marginBottom: 12 }}>
            <label className="business-field-label">Address Line</label>
            <input type="text" id="edit-org-address1-input" value={addressLine1} onChange={(e) => setAddressLine1(e.target.value)} className="business-field-input" />
          </div>
          <div className="business-form-grid-3">
            <div className="business-field-group">
              <label className="business-field-label">City</label>
              <input type="text" id="edit-org-city-input" value={city} onChange={(e) => setCity(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">State</label>
              <input type="text" id="edit-org-state-input" value={state} onChange={(e) => setState(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">PIN Code</label>
              <input type="text" id="edit-org-pin-input" maxLength={6} value={pincode} onChange={(e) => setPincode(e.target.value)} className="business-field-input" />
            </div>
          </div>
        </div>

        <div className="business-master-section">
          <div className="business-section-title">
            <User size={16} color="var(--primary, #008069)" />
            <span>4. Primary Authorized Contact Person</span>
          </div>
          <div className="business-form-grid-3">
            <div className="business-field-group">
              <label className="business-field-label">Contact Name</label>
              <input type="text" id="edit-org-poc-name-input" value={pocName} onChange={(e) => setPocName(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Mobile Number</label>
              <input type="tel" id="edit-org-poc-phone-input" value={pocPhone} onChange={(e) => setPocPhone(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Email</label>
              <input type="email" id="edit-org-poc-email-input" value={pocEmail} onChange={(e) => setPocEmail(e.target.value)} className="business-field-input" />
            </div>
          </div>
        </div>

        <div className="business-master-section" style={{ borderBottom: 'none' }}>
          <div className="business-section-title">
            <CreditCard size={16} color="var(--primary, #008069)" />
            <span>5. Settlement &amp; Billing Bank Account</span>
          </div>
          <div className="business-form-grid-3">
            <div className="business-field-group">
              <label className="business-field-label">Bank Name</label>
              <input type="text" id="edit-org-bank-name-input" value={bankName} onChange={(e) => setBankName(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">Account Number</label>
              <input type="text" id="edit-org-bank-account-input" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="business-field-input" />
            </div>
            <div className="business-field-group">
              <label className="business-field-label">IFSC Code</label>
              <input type="text" id="edit-org-bank-ifsc-input" value={ifscCode} onChange={(e) => setIfscCode(e.target.value.toUpperCase())} className="business-field-input" style={{ textTransform: 'uppercase' }} />
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
