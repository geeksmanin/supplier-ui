import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Loader2,
  Camera,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import {
  Select,
  SelectOption,
  DraftBanner,
  INDIAN_STATES_GST_OPTIONS,
  uploadMediaFile,
  resolveMediaUrl,
  useToast,
} from '@geeksman/core-ui';
import { useOrganisationFormCard } from '../hooks/useOrganisationFormCard';
import { CreateOrganisationCardMobileProps } from './CreateOrganisationCard.types';
import { CreateOrgCaptchaBar } from './CreateOrgCaptchaBar';
import { CreateOrgAddressesSection } from './CreateOrgAddressesSection';
import { CreateOrgDocumentsSection } from './CreateOrgDocumentsSection';
import { CreateOrgContactsSection } from './CreateOrgContactsSection';
import { CreateOrgBankAccountsSection } from './CreateOrgBankAccountsSection';
import { CreateOrgChatWizardMobile } from './CreateOrgChatWizard.mobile';
import '../BusinessWorkspace/BusinessWorkspace.css';

const REGISTRATION_TYPE_OPTIONS: SelectOption[] = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Composition', label: 'Composition' },
  { value: 'Unregistered', label: 'Unregistered' },
  { value: 'SEZ / Overseas', label: 'SEZ / Overseas' },
];

export const CreateOrganisationCardMobile: React.FC<CreateOrganisationCardMobileProps> = (props) => {
  const form = useOrganisationFormCard(props);
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please upload an image file (PNG, JPG, SVG)', 'warning');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showToast('Logo file size must be less than 5MB', 'warning');
      return;
    }
    setUploadingLogo(true);
    try {
      const url = await uploadMediaFile(file, 'organisations');
      form.setLogo(url);
      showToast('Logo uploaded successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload logo', 'error');
    } finally {
      setUploadingLogo(false);
    }
  };

  if (form.onboardingStage !== 'prefilled-card') {
    return (
      <div style={{ width: '100%', maxWidth: '100%', margin: '0 auto', padding: '12px 14px 80px 14px' }}>
        {form.hasDraft && (
          <div style={{ marginBottom: 14 }}>
            <DraftBanner
              draftTime={form.draftTime || ''}
              onRestore={form.handleRestoreDraft}
              onDismiss={form.handleDismissDraft}
            />
          </div>
        )}
        <CreateOrgChatWizardMobile
          stage={form.onboardingStage}
          gstin={form.gstin}
          pan={form.pan}
          captchaBase64={form.captchaBase64}
          captchaInput={form.captchaInput}
          loadingCaptcha={form.loadingCaptcha}
          submittingGstDetails={form.submittingGstDetails}
          gstErrorMsg={form.gstErrorMsg}
          onSelectTaxType={form.selectTaxType}
          onGstinChange={form.handleGstinChange}
          onSubmitGstin={form.submitGstin}
          onPanChange={form.setPan}
          onSubmitPan={form.submitPan}
          onCaptchaInputChange={form.setCaptchaInput}
          onRefreshCaptcha={form.loadCaptcha}
          onVerifyCaptcha={form.handleVerifyGstWithCaptcha}
          onBackToTaxType={form.restartOnboarding}
          onBackToGstin={() => form.setOnboardingStage('ask-gstin')}
          onCancel={props.onCancel}
        />
      </div>
    );
  }

  return (
    <div className="business-unified-create-card" style={{ padding: '12px 14px 80px 14px' }}>
      {/* Top Mobile App Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingBottom: 12,
          borderBottom: '1px solid var(--border-color, #e2e8f0)',
          marginBottom: 14,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button
            type="button"
            onClick={form.onCancel}
            aria-label="Back to organisations list"
            style={{
              background: 'none',
              border: 'none',
              padding: 6,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              color: 'var(--text-primary)',
            }}
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text-primary)' }}>
              New Organisation
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>
              1-Click GST auto-fill or manual entry
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={form.handleSubmit}
          disabled={form.submitting || !form.name.trim()}
          className="business-btn-save"
          style={{ padding: '6px 14px', fontSize: 13 }}
        >
          {form.submitting ? <Loader2 size={14} className="animate-spin" /> : 'Save'}
        </button>
      </div>

      {/* Draft Restoration Banner */}
      {form.hasDraft && (
        <div style={{ marginBottom: 12 }}>
          <DraftBanner
            draftTime={form.draftTime || ''}
            onRestore={form.handleRestoreDraft}
            onDismiss={form.handleDismissDraft}
          />
        </div>
      )}

      {/* Onboarding Status / Re-verify Banner */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: form.gstin ? '#f0fdf4' : form.pan ? '#eff6ff' : '#f8fafc',
          border: `1.5px solid ${form.gstin ? '#86efac' : form.pan ? '#93c5fd' : '#cbd5e1'}`,
          borderRadius: '10px',
          padding: '8px 12px',
          marginBottom: '14px',
          gap: 8,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {form.gstin ? (
            <>
              <CheckCircle2 size={15} color="#16a34a" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#166534' }}>
                GSTIN: <code style={{ letterSpacing: '0.05em' }}>{form.gstin}</code>
              </span>
            </>
          ) : form.pan ? (
            <>
              <CreditCard size={15} color="#2563eb" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#1e40af' }}>
                PAN: <code style={{ letterSpacing: '0.05em' }}>{form.pan}</code>
              </span>
            </>
          ) : (
            <>
              <Building2 size={15} color="#475569" />
              <span style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                Manual Setup
              </span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={form.restartOnboarding}
          style={{
            background: 'none',
            border: 'none',
            color: form.gstin ? '#15803d' : form.pan ? '#1d4ed8' : '#008069',
            fontSize: '11px',
            fontWeight: 700,
            cursor: 'pointer',
            padding: 0,
            textDecoration: 'underline',
          }}
        >
          {form.gstin ? 'Re-verify' : form.pan ? 'Use GST' : 'Auto-fill'}
        </button>
      </div>

      <form onSubmit={form.handleSubmit}>
        {/* Section 1: In-Card GSTIN & Captcha Auto-Fill */}
        <CreateOrgCaptchaBar
          gstin={form.gstin}
          onGstinChange={form.handleGstinChange}
          captchaBase64={form.captchaBase64}
          captchaInput={form.captchaInput}
          onCaptchaInputChange={form.setCaptchaInput}
          onRefreshCaptcha={form.loadCaptcha}
          onVerifyWithCaptcha={form.handleVerifyGstWithCaptcha}
          loadingCaptcha={form.loadingCaptcha}
          submittingGstDetails={form.submittingGstDetails}
          gstErrorMsg={form.gstErrorMsg}
        />

        {/* Section 2: Legal Business Identity */}
        <div className="business-create-section">
          <div className="business-section-title">
            <Building2 size={16} color="var(--primary, #008069)" />
            <span>2. Legal Business Identity</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <div
              style={{
                width: 58,
                height: 58,
                borderRadius: 12,
                border: '1px dashed var(--border-color)',
                background: 'var(--bg-secondary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                flexShrink: 0,
              }}
            >
              {form.logo ? (
                <img
                  src={resolveMediaUrl(form.logo)}
                  alt="Company Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              ) : (
                <Building2 size={24} color="var(--text-secondary)" />
              )}
            </div>

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleLogoUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingLogo}
                className="business-btn-update"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '5px 10px' }}
              >
                {uploadingLogo ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
                <span>{form.logo ? 'Change Logo' : 'Upload Logo'}</span>
              </button>
              <div style={{ fontSize: 11, color: 'var(--text-secondary)', marginTop: 3 }}>
                PNG, JPG or SVG up to 5MB
              </div>
            </div>
          </div>

          <div className="business-field-group">
            <label className="business-field-label">
              Organisation Legal Name <span style={{ color: 'var(--danger)' }}>*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => form.setName(e.target.value)}
              placeholder="e.g. Swastik Associates Pvt Ltd"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Trade / Brand Name</label>
            <input
              type="text"
              value={form.tradeName}
              onChange={(e) => form.setTradeName(e.target.value)}
              placeholder="e.g. Swastik Brand"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Constitution Type</label>
            <Select
              options={form.constitutionOptions}
              value={form.constitution}
              onChange={(val) => form.setConstitution(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Organisation Code</label>
            <input
              type="text"
              value={form.autoGenerateCode ? '' : form.code}
              onChange={(e) => form.setCode(e.target.value)}
              disabled={form.autoGenerateCode}
              placeholder={form.autoGenerateCode ? 'Auto-generated upon save' : 'Enter unique code'}
              className="business-field-input"
              style={{ background: form.autoGenerateCode ? 'var(--bg-secondary)' : '#ffffff' }}
            />
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, marginTop: 4, cursor: 'pointer', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={form.autoGenerateCode}
                onChange={(e) => form.setAutoGenerateCode(e.target.checked)}
              />
              Auto-generate Code
            </label>
          </div>
        </div>

        {/* Primary Communication Details */}
        <div className="business-create-section">
          <div className="business-section-title">
            <span>Primary Communication Details</span>
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Primary Mobile / Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => form.setPhone(e.target.value)}
              placeholder="e.g. +91 9876543210"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Primary E-Mail ID</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => form.setEmail(e.target.value)}
              placeholder="e.g. contact@company.com"
              className="business-field-input"
            />
          </div>
        </div>

        {/* Statutory Information */}
        <div className="business-create-section">
          <div className="business-section-title">
            <span>Statutory Information</span>
          </div>

          <div className="business-field-group">
            <label className="business-field-label">GST No. (Statutory)</label>
            <input
              type="text"
              value={form.gstin}
              onChange={(e) => form.handleGstinChange(e.target.value)}
              placeholder="e.g. 07AAAAA0000A1Z5"
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Registration Type</label>
            <Select
              options={REGISTRATION_TYPE_OPTIONS}
              value={form.regType}
              onChange={(val) => form.setRegType(Array.isArray(val) ? val[0] : val)}
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">PAN No.</label>
            <input
              type="text"
              value={form.pan}
              onChange={(e) => form.setPan(e.target.value.toUpperCase())}
              placeholder="e.g. AAAAA0000A"
              maxLength={10}
              className="business-field-input"
            />
          </div>

          <div className="business-field-group">
            <label className="business-field-label">Place of Supply (POS)</label>
            <Select
              options={INDIAN_STATES_GST_OPTIONS}
              value={form.placeOfSupply}
              onChange={(val) => form.setPlaceOfSupply(Array.isArray(val) ? val[0] : val)}
            />
          </div>
        </div>

        {/* Section 3: Operating Addresses */}
        <CreateOrgAddressesSection
          addresses={form.addresses}
          addressTypeOptions={form.addressTypeOptions}
          draftAddrType={form.draftAddrType}
          setDraftAddrType={form.setDraftAddrType}
          draftAddrLine={form.draftAddrLine}
          setDraftAddrLine={form.setDraftAddrLine}
          draftAddrLine2={form.draftAddrLine2}
          setDraftAddrLine2={form.setDraftAddrLine2}
          draftAddrCity={form.draftAddrCity}
          setDraftAddrCity={form.setDraftAddrCity}
          draftAddrDistrict={form.draftAddrDistrict}
          setDraftAddrDistrict={form.setDraftAddrDistrict}
          draftAddrState={form.draftAddrState}
          setDraftAddrState={form.setDraftAddrState}
          draftAddrPin={form.draftAddrPin}
          handlePincodeChange={form.handlePincodeChange}
          loadingPostal={form.loadingPostal}
          editingAddressIndex={form.editingAddressIndex}
          handleSaveAddress={form.handleSaveAddress}
          handleEditAddress={form.handleEditAddress}
          handleCancelAddressEdit={form.handleCancelAddressEdit}
          handleRemoveAddress={form.handleRemoveAddress}
        />

        {/* Section 4: Document Attachments */}
        <CreateOrgDocumentsSection
          documents={form.documents}
          documentTypeOptions={form.documentTypeOptions}
          draftDocType={form.draftDocType}
          setDraftDocType={form.setDraftDocType}
          draftDocName={form.draftDocName}
          setDraftDocName={form.setDraftDocName}
          draftDocNumber={form.draftDocNumber}
          setDraftDocNumber={form.setDraftDocNumber}
          draftDocFile={form.draftDocFile}
          uploadingDoc={form.uploadingDoc}
          handleFileChange={form.handleFileChange}
          handleAddDocument={form.handleAddDocument}
          handleRemoveDocument={form.handleRemoveDocument}
        />

        {/* Section 5: Linked Contact Persons */}
        <CreateOrgContactsSection
          contacts={form.contacts}
          draftContactName={form.draftContactName}
          setDraftContactName={form.setDraftContactName}
          draftContactDesignation={form.draftContactDesignation}
          setDraftContactDesignation={form.setDraftContactDesignation}
          draftContactDepartment={form.draftContactDepartment}
          setDraftContactDepartment={form.setDraftContactDepartment}
          draftContactPhone={form.draftContactPhone}
          setDraftContactPhone={form.setDraftContactPhone}
          draftContactEmail={form.draftContactEmail}
          setDraftContactEmail={form.setDraftContactEmail}
          draftContactIsPrimary={form.draftContactIsPrimary}
          setDraftContactIsPrimary={form.setDraftContactIsPrimary}
          handleAddContact={form.handleAddContact}
          handleRemoveContact={form.handleRemoveContact}
          handleSetPrimaryContact={form.handleSetPrimaryContact}
        />

        {/* Section 6: Bank Information */}
        <CreateOrgBankAccountsSection
          bankAccounts={form.bankAccounts}
          draftBankName={form.draftBankName}
          setDraftBankName={form.setDraftBankName}
          draftAccountNumber={form.draftAccountNumber}
          setDraftAccountNumber={form.setDraftAccountNumber}
          draftIfscCode={form.draftIfscCode}
          setDraftIfscCode={form.setDraftIfscCode}
          draftAccountHolder={form.draftAccountHolder}
          setDraftAccountHolder={form.setDraftAccountHolder}
          draftAccountType={form.draftAccountType}
          setDraftAccountType={form.setDraftAccountType}
          draftBankIsPrimary={form.draftBankIsPrimary}
          setDraftBankIsPrimary={form.setDraftBankIsPrimary}
          handleAddBank={form.handleAddBank}
          handleRemoveBank={form.handleRemoveBank}
          handleSetPrimaryBank={form.handleSetPrimaryBank}
        />

        {/* Remarks / Notes */}
        <div className="business-create-section">
          <div className="business-section-title">
            <span>Remarks / Notes</span>
          </div>
          <div className="business-field-group">
            <textarea
              value={form.remarks}
              onChange={(e) => form.setRemarks(e.target.value)}
              placeholder="Enter statutory notes or remarks..."
              rows={3}
              className="business-field-input"
              style={{ resize: 'vertical' }}
            />
          </div>
        </div>

        {/* Mobile Fixed Bottom Action Bar */}
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'var(--bg-primary)',
            borderTop: '1px solid var(--border-color)',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: 12,
            zIndex: 100,
            boxShadow: '0 -2px 10px rgba(0,0,0,0.06)',
          }}
        >
          <button
            type="button"
            onClick={form.onCancel}
            className="business-btn-cancel"
            style={{ flex: 1, padding: '10px 16px' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={form.submitting || !form.name.trim()}
            className="business-btn-save"
            style={{ flex: 2, padding: '10px 16px' }}
          >
            {form.submitting ? (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Loader2 size={16} className="animate-spin" />
                <span>Saving...</span>
              </span>
            ) : (
              'Save Profile'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
