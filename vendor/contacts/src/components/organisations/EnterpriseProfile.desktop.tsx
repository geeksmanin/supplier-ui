import React, { useState } from 'react';
import { Button, useToast, Select, Loader, useMediaUpload } from '@geeksman/core-ui';
import { EnterpriseProfileData, ProfileAddress, ProfileDocument } from './EnterpriseProfile';
import { OrganisationLogoUpload } from './OrganisationLogoUpload';
import { enterpriseStyles } from './EnterpriseProfile.styles';

interface EnterpriseProfileDesktopProps {
  loading: boolean;
  saving: boolean;
  profile: EnterpriseProfileData;
  setProfile: React.Dispatch<React.SetStateAction<EnterpriseProfileData>>;
  handleSaveProfile: (data: EnterpriseProfileData) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const EnterpriseProfileDesktop: React.FC<EnterpriseProfileDesktopProps> = ({
  loading,
  saving,
  profile,
  setProfile,
  handleSaveProfile,
  refreshProfile,
}) => {
  const { showToast } = useToast();
  const { uploadMedia } = useMediaUpload();

  // Local state edit fields
  const [name, setName] = useState(profile.name);
  const [regNum, setRegNum] = useState(profile.registration_number);
  const [taxNum, setTaxNum] = useState(profile.tax_number);
  const [remark, setRemark] = useState(profile.remark);
  const [pan, setPan] = useState(profile.pan);
  const [gst, setGst] = useState(profile.gst);
  const [tan, setTan] = useState(profile.tan);

  // Addresses state
  const [billing, setBilling] = useState<ProfileAddress>({ ...profile.billing_address });
  const [shipping, setShipping] = useState<ProfileAddress>({ ...profile.shipping_address });

  // Documents state
  const [documents, setDocuments] = useState<ProfileDocument[]>([...profile.documents]);

  React.useEffect(() => {
    setName(profile.name);
    setRegNum(profile.registration_number);
    setTaxNum(profile.tax_number);
    setRemark(profile.remark);
    setPan(profile.pan);
    setGst(profile.gst);
    setTan(profile.tan);
    setBilling({ ...profile.billing_address });
    setShipping({ ...profile.shipping_address });
    setDocuments([...profile.documents]);
  }, [profile]);

  const onSave = (e: React.FormEvent) => {
    e.preventDefault();
    handleSaveProfile({
      id: profile.id,
      name,
      registration_number: regNum,
      tax_number: taxNum,
      remark,
      logo: profile.logo,
      pan,
      gst,
      tan,
      billing_address: billing,
      shipping_address: shipping,
      documents,
    });
  };

  const copyBillingToShipping = () => {
    setShipping({ ...billing });
    showToast('Billing address copied to shipping address', 'success');
  };

  const addDocumentRow = () => {
    setDocuments([
      ...documents,
      { name: '', document_type: 'GST', file_id: '', number: '' }
    ]);
  };

  const removeDocumentRow = (index: number) => {
    setDocuments(documents.filter((_, idx) => idx !== index));
  };

  const handleDocumentChange = (index: number, field: keyof ProfileDocument, value: string) => {
    const updated = [...documents];
    updated[index] = { ...updated[index], [field]: value };
    setDocuments(updated);
  };

  const handleFileUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      showToast('Uploading file...', 'info');
      const res = await uploadMedia(file, 'organisation-documents');
      if (res?.filename) {
        const updated = [...documents];
        updated[index].file_id = res.filename;
        setDocuments(updated);
        showToast('File uploaded successfully', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('File upload failed', 'error');
    }
  };

  if (loading) {
    return (
      <div style={enterpriseStyles.loadingContainer}>
        <Loader message="Loading enterprise profile..." size="lg" variant="spinner" />
      </div>
    );
  }

  return (
    <div style={enterpriseStyles.pageContainer}>
      {/* Header Bar */}
      <div style={enterpriseStyles.headerBar}>
        <div>
          <div style={enterpriseStyles.breadcrumbRow}>
            <span>Settings</span>
            <span>/</span>
            <span style={enterpriseStyles.breadcrumbCurrent}>Enterprise Profile</span>
          </div>
          <h1 style={enterpriseStyles.pageTitle}>Enterprise Profile</h1>
        </div>
        <div style={enterpriseStyles.btnGroup}>
          <Button variant="secondary" onClick={refreshProfile} disabled={saving}>
            Refresh
          </Button>
          <Button variant="primary" onClick={onSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save Profile'}
          </Button>
        </div>
      </div>

      <div style={enterpriseStyles.contentArea}>
        {/* Row 1: Basic Information & Statutory Registration */}
        <div style={enterpriseStyles.colGrid2}>
          {/* Card 1: Basic Corporate Info */}
          <div style={enterpriseStyles.card}>
            <h2 style={enterpriseStyles.cardTitle}>Basic Information</h2>
            <div style={enterpriseStyles.formCol}>
              <OrganisationLogoUpload
                logo={profile.logo}
                onChange={(newLogo) => setProfile((prev) => ({ ...prev, logo: newLogo }))}
                disabled={saving}
              />

              <div>
                <label style={enterpriseStyles.fieldLabel}>Enterprise Legal Name *</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="Enter enterprise legal name"
                  required
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Registration / Incorporation Number</label>
                <input
                  type="text"
                  value={regNum}
                  onChange={(e) => setRegNum(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="e.g. CIN / Company Reg No"
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Remarks / Statutory Note</label>
                <textarea
                  value={remark}
                  onChange={(e) => setRemark(e.target.value)}
                  rows={3}
                  style={enterpriseStyles.input}
                  placeholder="Additional profile information, invoice footers, or statutory notes..."
                />
              </div>
            </div>
          </div>

          {/* Card 2: Statutory Tax IDs */}
          <div style={enterpriseStyles.card}>
            <h2 style={enterpriseStyles.cardTitle}>Statutory Registrations</h2>
            <div style={enterpriseStyles.formCol}>
              <div>
                <label style={enterpriseStyles.fieldLabel}>GSTIN (Goods and Services Tax ID)</label>
                <input
                  type="text"
                  value={gst}
                  onChange={(e) => setGst(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="e.g. 27AAAAA0000A1Z5"
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Permanent Account Number (PAN)</label>
                <input
                  type="text"
                  value={pan}
                  onChange={(e) => setPan(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="e.g. AAAAA0000A"
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Tax Deduction and Collection Account Number (TAN)</label>
                <input
                  type="text"
                  value={tan}
                  onChange={(e) => setTan(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="e.g. PNEA12345B"
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Custom Tax Number (Legacy/State)</label>
                <input
                  type="text"
                  value={taxNum}
                  onChange={(e) => setTaxNum(e.target.value)}
                  style={enterpriseStyles.input}
                  placeholder="Optional custom identifier"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Row 2: Addresses */}
        <div style={enterpriseStyles.colGrid2}>
          {/* Card 3: Registered / Billing Address */}
          <div style={enterpriseStyles.card}>
            <h2 style={enterpriseStyles.cardTitle}>Registered Office / Billing Address</h2>
            <div style={enterpriseStyles.formCol}>
              <div>
                <label style={enterpriseStyles.fieldLabel}>Address Line 1 *</label>
                <input
                  type="text"
                  value={billing.address_line1}
                  onChange={(e) => setBilling({ ...billing, address_line1: e.target.value })}
                  style={enterpriseStyles.input}
                  placeholder="Building, street name"
                  required
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Address Line 2</label>
                <input
                  type="text"
                  value={billing.address_line2}
                  onChange={(e) => setBilling({ ...billing, address_line2: e.target.value })}
                  style={enterpriseStyles.input}
                  placeholder="Suite, unit, floor, locality"
                />
              </div>

              <div style={enterpriseStyles.grid2}>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>City *</label>
                  <input
                    type="text"
                    value={billing.city}
                    onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="City"
                    required
                  />
                </div>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>State *</label>
                  <input
                    type="text"
                    value={billing.state}
                    onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="State"
                    required
                  />
                </div>
              </div>

              <div style={enterpriseStyles.grid2}>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>Postal / Zip Code *</label>
                  <input
                    type="text"
                    value={billing.postal_code}
                    onChange={(e) => setBilling({ ...billing, postal_code: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="e.g. 400001"
                    required
                  />
                </div>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>Country *</label>
                  <input
                    type="text"
                    value={billing.country}
                    onChange={(e) => setBilling({ ...billing, country: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="Country"
                    required
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 4: Operating / Shipping Address */}
          <div style={enterpriseStyles.card}>
            <div style={enterpriseStyles.cardHeaderRow}>
              <h2 style={enterpriseStyles.cardTitleNoMargin}>Operating / Shipping Address</h2>
              <button
                type="button"
                onClick={copyBillingToShipping}
                style={enterpriseStyles.copyAddressBtn}
              >
                Copy Billing Address
              </button>
            </div>
            <div style={enterpriseStyles.formCol}>
              <div>
                <label style={enterpriseStyles.fieldLabel}>Address Line 1 *</label>
                <input
                  type="text"
                  value={shipping.address_line1}
                  onChange={(e) => setShipping({ ...shipping, address_line1: e.target.value })}
                  style={enterpriseStyles.input}
                  placeholder="Building, street name"
                  required
                />
              </div>

              <div>
                <label style={enterpriseStyles.fieldLabel}>Address Line 2</label>
                <input
                  type="text"
                  value={shipping.address_line2}
                  onChange={(e) => setShipping({ ...shipping, address_line2: e.target.value })}
                  style={enterpriseStyles.input}
                  placeholder="Suite, unit, floor, locality"
                />
              </div>

              <div style={enterpriseStyles.grid2}>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>City *</label>
                  <input
                    type="text"
                    value={shipping.city}
                    onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="City"
                    required
                  />
                </div>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>State *</label>
                  <input
                    type="text"
                    value={shipping.state}
                    onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="State"
                    required
                  />
                </div>
              </div>

              <div style={enterpriseStyles.grid2}>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>Postal / Zip Code *</label>
                  <input
                    type="text"
                    value={shipping.postal_code}
                    onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="e.g. 400001"
                    required
                  />
                </div>
                <div>
                  <label style={enterpriseStyles.fieldLabel}>Country *</label>
                  <input
                    type="text"
                    value={shipping.country}
                    onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                    style={enterpriseStyles.input}
                    placeholder="Country"
                    required
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Row 3: Statutory & Verification Documents */}
        <div style={enterpriseStyles.card}>
          <div style={enterpriseStyles.cardHeaderRow}>
            <div>
              <h2 style={enterpriseStyles.cardTitleNoMargin}>Statutory & Compliance Documents</h2>
              <p style={{ margin: '0.25rem 0 0 0', color: '#64748b', fontSize: '0.85rem' }}>
                Upload official company incorporation documents, PAN, GST certificate, trade licenses, etc.
              </p>
            </div>
            <Button variant="secondary" onClick={addDocumentRow} style={{ fontSize: '0.85rem' }}>
              + Add Document
            </Button>
          </div>

          {documents.length === 0 ? (
            <p style={enterpriseStyles.emptyText}>No compliance documents uploaded yet.</p>
          ) : (
            <div style={enterpriseStyles.formCol}>
              {documents.map((doc, idx) => (
                <div key={doc.id || doc.file_id || `doc_${idx}`} style={enterpriseStyles.docGridDesktop}>
                  {/* Doc Name */}
                  <div>
                    <label style={enterpriseStyles.docLabel}>Document Name</label>
                    <input
                      type="text"
                      value={doc.name}
                      placeholder="e.g. Certificate of Incorporation"
                      onChange={(e) => handleDocumentChange(idx, 'name', e.target.value)}
                      style={enterpriseStyles.docInput}
                    />
                  </div>

                  {/* Document Type */}
                  <div>
                    <label style={enterpriseStyles.docLabel}>Type</label>
                    <Select
                      value={doc.document_type}
                      onChange={(v) => handleDocumentChange(idx, 'document_type', v as string)}
                      options={[
                        { value: 'GST', label: 'GST Certificate' },
                        { value: 'PAN', label: 'PAN Card' },
                        { value: 'INCORPORATION', label: 'Certificate of Inc.' },
                        { value: 'LICENSE', label: 'Trade License' },
                        { value: 'CONTRACT', label: 'Contract / Agreement' },
                        { value: 'OTHER', label: 'Other Document' }
                      ]}
                      style={{ width: '100%' }}
                    />
                  </div>

                  {/* Document Number */}
                  <div>
                    <label style={enterpriseStyles.docLabel}>Document Number / ID</label>
                    <input
                      type="text"
                      value={doc.number}
                      placeholder="e.g. Reg Number"
                      onChange={(e) => handleDocumentChange(idx, 'number', e.target.value)}
                      style={enterpriseStyles.docInput}
                    />
                  </div>

                  {/* File Attachment / Upload */}
                  <div>
                    <label style={enterpriseStyles.docLabel}>Attachment</label>
                    {doc.file_id ? (
                      <div style={enterpriseStyles.docUploadedRow}>
                        <span style={enterpriseStyles.uploadedBadge}>✓ File Attached</span>
                        {doc.file_url && (
                          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" style={enterpriseStyles.viewFileLink}>
                            View ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDocumentChange(idx, 'file_id', '')}
                          style={enterpriseStyles.removeFileBtn}
                        >
                          Replace
                        </button>
                      </div>
                    ) : (
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(idx, e)}
                        style={{ fontSize: '0.8rem' }}
                      />
                    )}
                  </div>

                  {/* Action */}
                  <div>
                    <button
                      type="button"
                      onClick={() => removeDocumentRow(idx)}
                      style={enterpriseStyles.deleteDocBtn}
                      title="Remove Document"
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
