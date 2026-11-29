import React, { useState } from 'react';
import { Button, useToast, Select, Loader, useMediaUpload } from '@geeksman/core-ui';
import { EnterpriseProfileData, ProfileAddress, ProfileDocument } from './EnterpriseProfile';
import { OrganisationLogoUpload } from './OrganisationLogoUpload';
import { enterpriseStyles } from './EnterpriseProfile.styles';

interface EnterpriseProfileMobileProps {
  loading: boolean;
  saving: boolean;
  profile: EnterpriseProfileData;
  setProfile: React.Dispatch<React.SetStateAction<EnterpriseProfileData>>;
  handleSaveProfile: (data: EnterpriseProfileData) => Promise<void>;
  refreshProfile: () => Promise<void>;
}

export const EnterpriseProfileMobile: React.FC<EnterpriseProfileMobileProps> = ({
  loading,
  saving,
  profile,
  setProfile,
  handleSaveProfile,
  refreshProfile,
}) => {
  const { showToast } = useToast();
  const { uploadMedia } = useMediaUpload();

  const [name, setName] = useState(profile.name);
  const [regNum, setRegNum] = useState(profile.registration_number);
  const [taxNum, setTaxNum] = useState(profile.tax_number);
  const [remark, setRemark] = useState(profile.remark);
  const [pan, setPan] = useState(profile.pan);
  const [gst, setGst] = useState(profile.gst);
  const [tan, setTan] = useState(profile.tan);

  const [billing, setBilling] = useState<ProfileAddress>({ ...profile.billing_address });
  const [shipping, setShipping] = useState<ProfileAddress>({ ...profile.shipping_address });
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

  const onSave = () => {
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
    showToast('Billing address copied', 'success');
  };

  const addDocumentRow = () => {
    setDocuments([...documents, { name: '', document_type: 'GST', file_id: '', number: '' }]);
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
        <Loader message="Loading profile..." size="sm" variant="spinner" />
      </div>
    );
  }

  return (
    <div style={enterpriseStyles.mobilePageContainer}>
      {/* Header */}
      <div style={enterpriseStyles.mobileHeader}>
        <h1 style={enterpriseStyles.pageTitleMobile}>Enterprise Profile</h1>
        <p style={enterpriseStyles.mobileSubtitle}>Configure company statutory details</p>
      </div>

      {/* Unified Single-Form Fields Stack */}
      <div style={enterpriseStyles.mobileStack}>
        {/* 1. Basic Info */}
        <div style={enterpriseStyles.mobileCard}>
          <h3 style={enterpriseStyles.mobileSectionTitle}>Basic Info</h3>
          <div style={enterpriseStyles.mobileFormCol}>
            <OrganisationLogoUpload
              logo={profile.logo}
              onChange={(newLogo) => setProfile((prev) => ({ ...prev, logo: newLogo }))}
              disabled={saving}
            />
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Enterprise Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={enterpriseStyles.mobileInput}
                required
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Registration Number</label>
              <input
                type="text"
                value={regNum}
                onChange={(e) => setRegNum(e.target.value)}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Remarks / Tax Note</label>
              <textarea
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                rows={3}
                style={enterpriseStyles.mobileInput}
              />
            </div>
          </div>
        </div>

        {/* 2. Statutory Info */}
        <div style={enterpriseStyles.mobileCard}>
          <h3 style={enterpriseStyles.mobileSectionTitle}>Statutory Registrations</h3>
          <div style={enterpriseStyles.mobileFormCol}>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>GSTIN Number</label>
              <input
                type="text"
                value={gst}
                onChange={(e) => setGst(e.target.value)}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>PAN Number</label>
              <input
                type="text"
                value={pan}
                onChange={(e) => setPan(e.target.value)}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>TAN Number</label>
              <input
                type="text"
                value={tan}
                onChange={(e) => setTan(e.target.value)}
                style={enterpriseStyles.mobileInput}
              />
            </div>
          </div>
        </div>

        {/* 3. Billing Address */}
        <div style={enterpriseStyles.mobileCard}>
          <h3 style={enterpriseStyles.mobileSectionTitle}>Billing Address</h3>
          <div style={enterpriseStyles.mobileFormCol}>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Address Line 1</label>
              <input
                type="text"
                value={billing.address_line1}
                onChange={(e) => setBilling({ ...billing, address_line1: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Address Line 2</label>
              <input
                type="text"
                value={billing.address_line2}
                onChange={(e) => setBilling({ ...billing, address_line2: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>City</label>
              <input
                type="text"
                value={billing.city}
                onChange={(e) => setBilling({ ...billing, city: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>State</label>
              <input
                type="text"
                value={billing.state}
                onChange={(e) => setBilling({ ...billing, state: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div style={enterpriseStyles.mobileGrid2}>
              <div>
                <label style={enterpriseStyles.mobileFieldLabel}>Zip Code</label>
                <input
                  type="text"
                  value={billing.postal_code}
                  onChange={(e) => setBilling({ ...billing, postal_code: e.target.value })}
                  style={enterpriseStyles.mobileInput}
                />
              </div>
              <div>
                <label style={enterpriseStyles.mobileFieldLabel}>Country</label>
                <input
                  type="text"
                  value={billing.country}
                  onChange={(e) => setBilling({ ...billing, country: e.target.value })}
                  style={enterpriseStyles.mobileInput}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 4. Shipping Address */}
        <div style={enterpriseStyles.mobileCard}>
          <div style={enterpriseStyles.mobileCardHeaderRow}>
            <h3 style={enterpriseStyles.mobileSectionTitleNoMargin}>Shipping Address</h3>
            <button
              type="button"
              onClick={copyBillingToShipping}
              style={enterpriseStyles.mobileActionLink}
            >
              Copy Billing Address
            </button>
          </div>
          <div style={enterpriseStyles.mobileFormCol}>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Address Line 1</label>
              <input
                type="text"
                value={shipping.address_line1}
                onChange={(e) => setShipping({ ...shipping, address_line1: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>Address Line 2</label>
              <input
                type="text"
                value={shipping.address_line2}
                onChange={(e) => setShipping({ ...shipping, address_line2: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>City</label>
              <input
                type="text"
                value={shipping.city}
                onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div>
              <label style={enterpriseStyles.mobileFieldLabel}>State</label>
              <input
                type="text"
                value={shipping.state}
                onChange={(e) => setShipping({ ...shipping, state: e.target.value })}
                style={enterpriseStyles.mobileInput}
              />
            </div>
            <div style={enterpriseStyles.mobileGrid2}>
              <div>
                <label style={enterpriseStyles.mobileFieldLabel}>Zip Code</label>
                <input
                  type="text"
                  value={shipping.postal_code}
                  onChange={(e) => setShipping({ ...shipping, postal_code: e.target.value })}
                  style={enterpriseStyles.mobileInput}
                />
              </div>
              <div>
                <label style={enterpriseStyles.mobileFieldLabel}>Country</label>
                <input
                  type="text"
                  value={shipping.country}
                  onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                  style={enterpriseStyles.mobileInput}
                />
              </div>
            </div>
          </div>
        </div>

        {/* 5. Documents */}
        <div style={enterpriseStyles.mobileCard}>
          <div style={enterpriseStyles.mobileCardHeaderRow}>
            <h3 style={enterpriseStyles.mobileSectionTitleNoMargin}>Verification Docs</h3>
            <button
              type="button"
              onClick={addDocumentRow}
              style={enterpriseStyles.mobileAddDocBtn}
            >
              + Add Document
            </button>
          </div>

          {documents.length === 0 ? (
            <p style={enterpriseStyles.emptyText}>No documents uploaded.</p>
          ) : (
            <div style={enterpriseStyles.mobileFormCol}>
              {documents.map((doc, idx) => (
                <div key={doc.id || doc.file_id || `doc_${idx}`} style={enterpriseStyles.mobileDocCard}>
                  <div style={enterpriseStyles.mobileDocHeaderRow}>
                    <span style={enterpriseStyles.mobileDocBadge}>Doc #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeDocumentRow(idx)}
                      style={enterpriseStyles.mobileDocDeleteBtn}
                    >
                      Delete
                    </button>
                  </div>
                  <div>
                    <label style={enterpriseStyles.mobileDocLabel}>Doc Name</label>
                    <input
                      type="text"
                      value={doc.name}
                      placeholder="e.g. GST Registration"
                      onChange={(e) => handleDocumentChange(idx, 'name', e.target.value)}
                      style={enterpriseStyles.mobileDocInput}
                    />
                  </div>
                  <div style={enterpriseStyles.mobileGrid2}>
                    <div>
                      <label style={enterpriseStyles.mobileDocLabel}>Type</label>
                      <Select
                        value={doc.document_type}
                        onChange={(v) => handleDocumentChange(idx, 'document_type', v as string)}
                        options={[
                          { value: 'GST', label: 'GST Registration' },
                          { value: 'PAN', label: 'PAN Card' },
                          { value: 'LICENSE', label: 'Trade License' },
                          { value: 'CONTRACT', label: 'Contract' },
                          { value: 'OTHER', label: 'Other' }
                        ]}
                        style={{ width: '100%' }}
                      />
                    </div>
                    <div>
                      <label style={enterpriseStyles.mobileDocLabel}>Number</label>
                      <input
                        type="text"
                        value={doc.number}
                        placeholder="Reg No"
                        onChange={(e) => handleDocumentChange(idx, 'number', e.target.value)}
                        style={enterpriseStyles.mobileDocInput}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={enterpriseStyles.mobileDocLabel}>File</label>
                    {doc.file_id ? (
                      <div style={enterpriseStyles.mobileDocFileRow}>
                        <span style={enterpriseStyles.mobileDocUploadedBadge}>✓ Uploaded</span>
                        {doc.file_url && (
                          <a href={doc.file_url} target="_blank" rel="noopener noreferrer" style={enterpriseStyles.mobileDocViewLink}>
                            View ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDocumentChange(idx, 'file_id', '')}
                          style={enterpriseStyles.mobileDocReplaceBtn}
                        >
                          Replace
                        </button>
                      </div>
                    ) : (
                      <input
                        type="file"
                        onChange={(e) => handleFileUpload(idx, e)}
                        style={enterpriseStyles.mobileFileInput}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div style={enterpriseStyles.mobileBottomBar}>
        <Button variant="secondary" onClick={refreshProfile} style={enterpriseStyles.mobileBtnSecondary} disabled={saving}>
          Refresh
        </Button>
        <Button variant="primary" onClick={onSave} style={enterpriseStyles.mobileBtnPrimary} disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </Button>
      </div>
    </div>
  );
};
