import React from 'react';
import { Button, Select } from '@geeksman/core-ui';
import { OrganisationLogoUpload } from './OrganisationLogoUpload';
import { enterpriseStyles } from './EnterpriseProfile.styles';
import { ShimmerCardList } from '../common/ShimmerSkeleton';
import type { EnterpriseProfileViewProps } from './EnterpriseProfile.types';

export const EnterpriseProfileMobile: React.FC<EnterpriseProfileViewProps> = ({
  loading,
  saving,
  profile,
  setProfile,
  refreshProfile,
  name,
  setName,
  regNum,
  setRegNum,
  taxNum,
  setTaxNum,
  remark,
  setRemark,
  pan,
  setPan,
  gst,
  setGst,
  tan,
  setTan,
  billing,
  setBilling,
  shipping,
  setShipping,
  documents,
  onSave,
  copyBillingToShipping,
  addDocumentRow,
  removeDocumentRow,
  handleDocumentChange,
  handleFileUpload,
}) => {
  if (loading) {
    return (
      <div style={enterpriseStyles.loadingContainer}>
        <ShimmerCardList count={4} height={64} />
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
