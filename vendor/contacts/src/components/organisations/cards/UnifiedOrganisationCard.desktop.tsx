import React, { useState, useEffect } from 'react';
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
  CheckCircle2,
  AlertCircle,
  Camera,
  Loader2,
} from 'lucide-react';
import { Select, SelectOption, useMediaUpload, resolveMediaUrl, useToast } from '@geeksman/core-ui';
import { UnifiedOrganisationCardProps } from './UnifiedOrganisationCard';
import '../BusinessWorkspace/BusinessWorkspace.css';

const CONSTITUTION_OPTIONS: SelectOption[] = [
  { value: '', label: 'Select Constitution (Optional)' },
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Proprietorship', label: 'Proprietorship' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
];

export const UnifiedOrganisationCardDesktop: React.FC<UnifiedOrganisationCardProps> = ({
  business,
  isEditing = false,
  onSave,
  onCancel,
  onSetPrimary,
  addresses = [],
  contacts = [],
  bankAccounts = [],
  documents = [],
}) => {
  // Safe Array Normalization
  const safeAddresses = Array.isArray(addresses)
    ? addresses
    : Array.isArray((addresses as any)?.addresses)
    ? (addresses as any).addresses
    : Array.isArray((addresses as any)?.data)
    ? (addresses as any).data
    : [];

  const safeContacts = Array.isArray(contacts)
    ? contacts
    : Array.isArray((contacts as any)?.contacts)
    ? (contacts as any).contacts
    : Array.isArray((contacts as any)?.data)
    ? (contacts as any).data
    : [];

  const safeBankAccounts = Array.isArray(bankAccounts)
    ? bankAccounts
    : Array.isArray((bankAccounts as any)?.bank_accounts)
    ? (bankAccounts as any).bank_accounts
    : Array.isArray((bankAccounts as any)?.data)
    ? (bankAccounts as any).data
    : [];

  const safeDocuments = Array.isArray(documents)
    ? documents
    : Array.isArray((documents as any)?.documents)
    ? (documents as any).documents
    : Array.isArray((documents as any)?.data)
    ? (documents as any).data
    : Array.isArray((business as any)?.documents)
    ? (business as any).documents
    : [];

  // Safe resolved entities
  const primaryAddress =
    safeAddresses.find((a) => a.is_default) ||
    safeAddresses[0] ||
    null;

  const primaryContact = safeContacts.find((c) => c.is_primary || c.is_poc) || safeContacts[0] || null;
  const initialContactName =
    primaryContact?.first_name ||
    (primaryContact as any)?.name ||
    business.primary_contact_name ||
    '';
  const initialContactPhone =
    primaryContact?.phone_number ||
    (primaryContact as any)?.phone ||
    business.primary_contact_phone ||
    '';
  const initialContactEmail =
    primaryContact?.email ||
    business.primary_contact_email ||
    '';

  const primaryBank =
    safeBankAccounts.find((b) => b.is_primary) ||
    safeBankAccounts[0] ||
    null;
  const initialBankName = primaryBank?.bank_name || '';
  const initialAccountNumber = primaryBank?.account_number || '';
  const initialIfscCode = primaryBank?.ifsc_code || '';

  // Local edit states
  const [name, setName] = useState(business?.name || '');
  const [tradeName, setTradeName] = useState(business?.trade_name || business?.name || '');
  const [constitution, setConstitution] = useState(business?.constitution || '');
  const [gstin, setGstin] = useState(business?.gstin || '');
  const [pan, setPan] = useState(business?.pan || '');
  const [logo, setLogo] = useState(business?.logo || business?.logo_url || '');

  const { showToast } = useToast();
  const { uploadMedia, uploading: uploadingLogo } = useMediaUpload();

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    try {
      const res = await uploadMedia(file, 'organisations');
      const uploadedId = res?.upload_id || res?.filename || res?.url;
      if (uploadedId) {
        setLogo(uploadedId);
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed to upload logo', 'error');
    }
  };

  // Address edit state
  const [addressLine1, setAddressLine1] = useState(primaryAddress?.address_line1 || '');
  const [city, setCity] = useState(primaryAddress?.city || '');
  const [state, setState] = useState(primaryAddress?.state || '');
  const [pincode, setPincode] = useState(primaryAddress?.postal_code || '');

  // Contact person edit state
  const [pocName, setPocName] = useState(initialContactName);
  const [pocPhone, setPocPhone] = useState(initialContactPhone);
  const [pocEmail, setPocEmail] = useState(initialContactEmail);

  // Bank account edit state
  const [bankName, setBankName] = useState(initialBankName);
  const [accountNumber, setAccountNumber] = useState(initialAccountNumber);
  const [ifscCode, setIfscCode] = useState(initialIfscCode);

  // Re-sync when business changes
  useEffect(() => {
    setName(business.name || '');
    setTradeName(business.trade_name || business.name || '');
    setConstitution(business.constitution || '');
    setGstin(business.gstin || '');
    setPan(business.pan || '');
    setLogo(business.logo || business.logo_url || '');
  }, [business]);

  useEffect(() => {
    if (primaryAddress) {
      setAddressLine1(primaryAddress.address_line1 || '');
      setCity(primaryAddress.city || '');
      setState(primaryAddress.state || '');
      setPincode(primaryAddress.postal_code || '');
    } else {
      setAddressLine1('');
      setCity('');
      setState('');
      setPincode('');
    }
  }, [primaryAddress]);

  useEffect(() => {
    setPocName(initialContactName);
    setPocPhone(initialContactPhone);
    setPocEmail(initialContactEmail);
  }, [initialContactName, initialContactPhone, initialContactEmail]);

  useEffect(() => {
    setBankName(initialBankName);
    setAccountNumber(initialAccountNumber);
    setIfscCode(initialIfscCode);
  }, [initialBankName, initialAccountNumber, initialIfscCode]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSave) return;
    await onSave({
      name: name.trim(),
      trade_name: tradeName.trim() || name.trim(),
      constitution,
      logo: logo.trim() || undefined,
      gstin: gstin.trim().toUpperCase(),
      pan: pan.trim().toUpperCase(),
      addresses: addressLine1.trim()
        ? [
            {
              type: 'REGISTERED',
              is_default: true,
              address_line1: addressLine1.trim(),
              city: city.trim(),
              state: state.trim(),
              postal_code: pincode.trim(),
            },
          ]
        : undefined,
      contact: (pocName.trim() || pocPhone.trim() || pocEmail.trim())
        ? {
            name: pocName.trim(),
            phone: pocPhone.trim() || undefined,
            email: pocEmail.trim(),
          }
        : undefined,
      bank: (bankName.trim() || accountNumber.trim())
        ? {
            bank_name: bankName.trim(),
            account_number: accountNumber.trim(),
            ifsc_code: ifscCode.trim().toUpperCase(),
          }
        : undefined,
    });
  };

  // 1. EDIT MODE
  if (isEditing) {
    return (
      <div className="business-unified-master-card">
        <form id="unified-org-edit-form" onSubmit={handleFormSubmit}>
          {/* Section 1: Legal Identity */}
          <div className="business-master-section">
            <div className="business-section-title">
              <Building2 size={16} color="var(--primary, #008069)" />
              <span>1. Legal Business Identity</span>
            </div>

            {/* Logo Uploader */}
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
                <input
                  type="text"
                  required
                  id="edit-org-name-input"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">Trade / Brand Name</label>
                <input
                  type="text"
                  id="edit-org-trade-name-input"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">Constitution</label>
                <Select
                  value={constitution}
                  options={CONSTITUTION_OPTIONS}
                  onChange={(val: any) => setConstitution(String(val))}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Statutory & GST */}
          <div className="business-master-section">
            <div className="business-section-title">
              <FileText size={16} color="var(--primary, #008069)" />
              <span>2. Statutory & Tax Identification</span>
            </div>
            <div className="business-form-grid-2">
              <div className="business-field-group">
                <label className="business-field-label">GSTIN (15 Digits)</label>
                <input
                  type="text"
                  id="edit-org-gstin-input"
                  maxLength={15}
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="business-field-input"
                  style={{ textTransform: 'uppercase', letterSpacing: '0.05em' }}
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">PAN Number</label>
                <input
                  type="text"
                  id="edit-org-pan-input"
                  maxLength={10}
                  value={pan}
                  onChange={(e) => setPan(e.target.value.toUpperCase())}
                  className="business-field-input"
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Registered Address */}
          <div className="business-master-section">
            <div className="business-section-title">
              <MapPin size={16} color="var(--primary, #008069)" />
              <span>3. Registered Office Address</span>
            </div>
            <div className="business-field-group" style={{ marginBottom: 12 }}>
              <label className="business-field-label">Address Line</label>
              <input
                type="text"
                id="edit-org-address1-input"
                value={addressLine1}
                onChange={(e) => setAddressLine1(e.target.value)}
                className="business-field-input"
              />
            </div>
            <div className="business-form-grid-3">
              <div className="business-field-group">
                <label className="business-field-label">City</label>
                <input
                  type="text"
                  id="edit-org-city-input"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">State</label>
                <input
                  type="text"
                  id="edit-org-state-input"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">PIN Code</label>
                <input
                  type="text"
                  id="edit-org-pin-input"
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="business-field-input"
                />
              </div>
            </div>
          </div>

          {/* Section 4: Authorized POC */}
          <div className="business-master-section">
            <div className="business-section-title">
              <User size={16} color="var(--primary, #008069)" />
              <span>4. Primary Authorized Contact Person</span>
            </div>
            <div className="business-form-grid-3">
              <div className="business-field-group">
                <label className="business-field-label">Contact Name</label>
                <input
                  type="text"
                  id="edit-org-poc-name-input"
                  value={pocName}
                  onChange={(e) => setPocName(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">Mobile Number</label>
                <input
                  type="tel"
                  id="edit-org-poc-phone-input"
                  value={pocPhone}
                  onChange={(e) => setPocPhone(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">Email</label>
                <input
                  type="email"
                  id="edit-org-poc-email-input"
                  value={pocEmail}
                  onChange={(e) => setPocEmail(e.target.value)}
                  className="business-field-input"
                />
              </div>
            </div>
          </div>

          {/* Section 5: Bank Account */}
          <div className="business-master-section" style={{ borderBottom: 'none' }}>
            <div className="business-section-title">
              <CreditCard size={16} color="var(--primary, #008069)" />
              <span>5. Settlement & Billing Bank Account</span>
            </div>
            <div className="business-form-grid-3">
              <div className="business-field-group">
                <label className="business-field-label">Bank Name</label>
                <input
                  type="text"
                  id="edit-org-bank-name-input"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">Account Number</label>
                <input
                  type="text"
                  id="edit-org-bank-account-input"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="business-field-input"
                />
              </div>
              <div className="business-field-group">
                <label className="business-field-label">IFSC Code</label>
                <input
                  type="text"
                  id="edit-org-bank-ifsc-input"
                  value={ifscCode}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  className="business-field-input"
                  style={{ textTransform: 'uppercase' }}
                />
              </div>
            </div>
          </div>
        </form>
      </div>
    );
  }

  // 2. VIEW MODE (Single Unified Master Card)
  return (
    <div className="business-unified-master-card">
      {/* Header Banner: Identity & Primary Status */}
      <div className="business-master-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {(business.logo_url || business.logo) ? (
            <img
              src={resolveMediaUrl(business.logo_url || business.logo)}
              alt={business.name}
              style={{
                width: 52,
                height: 52,
                borderRadius: 14,
                objectFit: 'contain',
                backgroundColor: 'var(--bg-card, white)',
                border: business.is_primary ? '2px solid var(--primary)' : '1px solid var(--border-color)',
                padding: 2,
                flexShrink: 0,
              }}
            />
          ) : (
            <div className={`business-avatar-badge ${business.is_primary ? 'primary' : ''}`} style={{ width: 52, height: 52, fontSize: 20 }}>
              {business.name ? business.name.charAt(0).toUpperCase() : 'B'}
            </div>
          )}

          <div>
            <div className="business-ribbon-title" style={{ fontSize: 18 }}>
              <span>{business.trade_name || business.name}</span>
              <ShieldCheck size={20} color="var(--primary, #008069)" />
            </div>
            <div className="business-ribbon-sub" style={{ fontSize: 13, marginTop: 4 }}>
              {business.name !== business.trade_name && (
                <span style={{ fontWeight: 600 }}>{business.name} • </span>
              )}
              {business.constitution ? <span>{business.constitution}</span> : null}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {business.is_primary ? (
            <span className="business-pill-badge primary" style={{ padding: '6px 12px', fontSize: 12 }}>
              <CheckCircle size={14} /> Primary Organisation
            </span>
          ) : null}
        </div>
      </div>

      {/* Section 1: Statutory & Tax Licenses */}
      <div className="business-master-section">
        <div className="business-section-title">
          <FileText size={16} color="var(--primary, #008069)" />
          <span>Statutory & Tax Identification</span>
        </div>
        <div className="business-form-grid-2">
          <div className="business-view-field">
            <span className="business-field-label">GSTIN Identification</span>
            <div className="business-view-value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {business.gstin ? (
                <>
                  <span style={{ fontWeight: 700, letterSpacing: '0.04em' }}>{business.gstin}</span>
                  <span className="business-pill-badge gst">Verified</span>
                </>
              ) : (
                <span className="business-pill-badge">Unregistered</span>
              )}
            </div>
          </div>

          <div className="business-view-field">
            <span className="business-field-label">Permanent Account Number (PAN)</span>
            <div className="business-view-value">
              {business.pan || (business.gstin && business.gstin.length === 15 ? business.gstin.substring(2, 12) : '—')}
            </div>
          </div>
        </div>
      </div>

      {/* Section 2: Registered Office Address */}
      <div className="business-master-section">
        <div className="business-section-title">
          <MapPin size={16} color="var(--primary, #008069)" />
          <span>Registered Office Address</span>
        </div>
        <div className="business-view-field">
          {primaryAddress ? (
            <div className="business-view-value">
              <div>{primaryAddress.address_line1}</div>
              {primaryAddress.address_line2 && (
                <div>{primaryAddress.address_line2}</div>
              )}
              <div className="business-text-muted" style={{ marginTop: 2 }}>
                {[primaryAddress.city, primaryAddress.district, primaryAddress.state, primaryAddress.postal_code].filter(Boolean).join(', ')}
              </div>
            </div>
          ) : (
            <div className="business-view-empty">
              No registered office address configured. Click Update to add.
            </div>
          )}
          {safeAddresses.length > 1 && (
            <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="business-field-label" style={{ fontSize: 11, fontWeight: 600 }}>Additional Addresses ({safeAddresses.length - 1})</span>
              {safeAddresses.filter(a => a !== primaryAddress).map((addr, idx) => (
                <div key={addr.id || idx} style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>[{addr.type || 'BRANCH'}]:</span> {addr.address_line1}, {[addr.city, addr.state, addr.postal_code].filter(Boolean).join(', ')}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Section 3: Primary Contact Person */}
      <div className="business-master-section">
        <div className="business-section-title">
          <User size={16} color="var(--primary, #008069)" />
          <span>Primary Authorized Signatory / Contact Person</span>
        </div>
        <div className="business-form-grid-3">
          <div className="business-view-field">
            <span className="business-field-label">Name</span>
            <div className="business-view-value">
              {primaryContact?.first_name ||
                (primaryContact as any)?.name ||
                business.primary_contact_name ||
                '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Mobile Phone</span>
            <div className="business-view-value">
              {primaryContact?.phone_number ||
                (primaryContact as any)?.phone ||
                business.primary_contact_phone ||
                '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Email</span>
            <div className="business-view-value">
              {primaryContact?.email ||
                business.primary_contact_email ||
                '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 4: Settlement Bank Account */}
      <div className="business-master-section">
        <div className="business-section-title">
          <CreditCard size={16} color="var(--primary, #008069)" />
          <span>Settlement & Billing Bank Account</span>
        </div>
        <div className="business-form-grid-3">
          <div className="business-view-field">
            <span className="business-field-label">Bank Name</span>
            <div className="business-view-value">
              {primaryBank?.bank_name || '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">Account Number</span>
            <div className="business-view-value">
              {primaryBank?.account_number
                ? `•••• •••• ${primaryBank.account_number.slice(-4)}`
                : '—'}
            </div>
          </div>
          <div className="business-view-field">
            <span className="business-field-label">IFSC Code</span>
            <div className="business-view-value">
              {primaryBank?.ifsc_code || '—'}
            </div>
          </div>
        </div>
      </div>

      {/* Section 5: Legal & Statutory Documents */}
      <div className="business-master-section" style={{ borderBottom: 'none' }}>
        <div className="business-section-title">
          <FileCheck size={16} color="var(--primary, #008069)" />
          <span>Legal & Statutory Documents</span>
        </div>
        {safeDocuments.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12, marginTop: 8 }}>
            {safeDocuments.map((doc, idx) => (
              <div
                key={doc.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-subtle)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                  <FileText size={18} color="var(--primary, #008069)" style={{ flexShrink: 0 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 13, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {doc.name || 'Document'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
                      <span className="business-pill-badge" style={{ fontSize: 10, padding: '2px 6px' }}>
                        {doc.document_type || (doc as any).doc_type || 'Statutory'}
                      </span>
                      {(doc.number || (doc as any).reference_number) && (
                        <span>• #{doc.number || (doc as any).reference_number}</span>
                      )}
                    </div>
                  </div>
                </div>
                {(doc.file_url || doc.file_id) && (
                  <a
                    href={resolveMediaUrl(doc.file_url || doc.file_id || '')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="business-pill-badge"
                    style={{ fontSize: 11, textDecoration: 'none', color: 'var(--primary)', cursor: 'pointer', flexShrink: 0 }}
                  >
                    View
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="business-view-empty">
            No statutory documents uploaded. Click Update to add.
          </div>
        )}
      </div>
    </div>
  );
};
