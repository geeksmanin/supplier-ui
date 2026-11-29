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
  { value: 'Limited Liability Partnership (LLP)', label: 'LLP' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
];

export const UnifiedOrganisationCardMobile: React.FC<UnifiedOrganisationCardProps> = ({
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

  const [addressLine1, setAddressLine1] = useState(primaryAddress?.address_line1 || '');
  const [city, setCity] = useState(primaryAddress?.city || '');
  const [state, setState] = useState(primaryAddress?.state || '');
  const [pincode, setPincode] = useState(primaryAddress?.postal_code || '');

  const [pocName, setPocName] = useState(initialContactName);
  const [pocPhone, setPocPhone] = useState(initialContactPhone);

  const [bankName, setBankName] = useState(initialBankName);
  const [accountNumber, setAccountNumber] = useState(initialAccountNumber);
  const [ifscCode, setIfscCode] = useState(initialIfscCode);

  useEffect(() => {
    setName(business.name || '');
    setTradeName(business.trade_name || business.name || '');
    setConstitution(business.constitution || '');
    setGstin(business.gstin || '');
    setPan(business.pan || '');
    setLogo(business.logo || business.logo_url || '');
  }, [business]);

  useEffect(() => {
    setPocName(initialContactName);
    setPocPhone(initialContactPhone);
  }, [initialContactName, initialContactPhone]);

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
      contact: (pocName.trim() || pocPhone.trim() || initialContactEmail.trim())
        ? {
            name: pocName.trim(),
            phone: pocPhone.trim() || undefined,
            email: initialContactEmail.trim(),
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
              <span>{business.trade_name || business.name}</span>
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

      <div className="business-master-section" style={{ borderBottom: 'none' }}>
        <div className="business-section-title">
          <FileCheck size={16} color="var(--primary, #008069)" />
          <span>Documents</span>
        </div>
        {safeDocuments.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 6 }}>
            {safeDocuments.map((doc, idx) => (
              <div
                key={doc.id || idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '8px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--border-color)',
                  backgroundColor: 'var(--bg-subtle)',
                  fontSize: 12,
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600, textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {doc.name || 'Document'}
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                    {doc.document_type || (doc as any).doc_type || 'Statutory'}
                    {(doc.number || (doc as any).reference_number) && ` • #${doc.number || (doc as any).reference_number}`}
                  </div>
                </div>
                {(doc.file_url || doc.file_id) && (
                  <a
                    href={resolveMediaUrl(doc.file_url || doc.file_id || '')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="business-pill-badge"
                    style={{ fontSize: 10, textDecoration: 'none', color: 'var(--primary)' }}
                  >
                    View
                  </a>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="business-text-muted" style={{ fontSize: 12 }}>
            No documents uploaded
          </div>
        )}
      </div>
    </div>
  );
};
