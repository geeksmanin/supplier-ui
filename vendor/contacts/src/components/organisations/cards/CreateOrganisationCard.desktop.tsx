import React from 'react';
import {
  Building2,
  FileText,
  CheckCircle2,
  Loader2,
  X,
  CreditCard,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { Select, DraftBanner, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { OrganisationLogoUpload } from '../OrganisationLogoUpload';
import { CreateOrganisationCardDesktopProps } from './CreateOrganisationCard.types';
import {
  useOrganisationFormCard,
  CONSTITUTION_OPTIONS,
} from '../hooks/useOrganisationFormCard';
import { CreateOrgCaptchaBar } from './CreateOrgCaptchaBar';
import { CreateOrgAddressesSection } from './CreateOrgAddressesSection';
import { CreateOrgDocumentsSection } from './CreateOrgDocumentsSection';
import { CreateOrgContactsSection } from './CreateOrgContactsSection';
import { CreateOrgBankAccountsSection } from './CreateOrgBankAccountsSection';
import { CreateOrgChatWizardDesktop } from './CreateOrgChatWizard.desktop';
import '../BusinessWorkspace/BusinessWorkspace.css';

const REGISTRATION_TYPE_OPTIONS = [
  { value: 'Regular', label: 'Regular' },
  { value: 'Composition', label: 'Composition' },
  { value: 'Unregistered', label: 'Unregistered' },
  { value: 'SEZ / Overseas', label: 'SEZ / Overseas' },
];

export const CreateOrganisationCardDesktop: React.FC<CreateOrganisationCardDesktopProps> = (props) => {
  const form = useOrganisationFormCard(props);

  if (form.onboardingStage !== 'prefilled-card') {
    return (
      <div style={{ maxWidth: '820px', width: '100%', margin: '0 auto' }}>
        {form.hasDraft && (
          <div style={{ marginBottom: 14 }}>
            <DraftBanner
              draftTime={form.draftTime || ''}
              onRestore={form.handleRestoreDraft}
              onDismiss={form.handleDismissDraft}
            />
          </div>
        )}
        <CreateOrgChatWizardDesktop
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
    <div className="business-unified-create-card">
      {/* Draft Restoration Banner */}
      {form.hasDraft && (
        <div style={{ marginBottom: 14 }}>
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
          padding: '10px 14px',
          marginBottom: '16px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {form.gstin ? (
            <>
              <CheckCircle2 size={16} color="#16a34a" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#166534' }}>
                Verified via Official GSTIN: <code style={{ letterSpacing: '0.05em' }}>{form.gstin}</code>
              </span>
            </>
          ) : form.pan ? (
            <>
              <CreditCard size={16} color="#2563eb" />
              <span style={{ fontSize: '13px', fontWeight: 700, color: '#1e40af' }}>
                Prefilled with PAN: <code style={{ letterSpacing: '0.05em' }}>{form.pan}</code>
              </span>
            </>
          ) : (
            <>
              <Building2 size={16} color="#475569" />
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>
                Manual Organisation Registration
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
            fontSize: '12px',
            fontWeight: 700,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '4px',
          }}
        >
          {form.gstin ? 'Change / Re-verify GST' : form.pan ? 'Add GSTIN instead' : 'Auto-fill with GST instead'}
        </button>
      </div>

      {/* Card Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="business-create-header-icon">
            <Building2 size={20} color="#008069" />
          </div>
          <div>
            <h2 className="business-create-header-title">Create New Organisation</h2>
            <p className="business-create-header-sub">
              1-Click GST auto-fill with live captcha or manual enterprise registration
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={props.onCancel}
          className="business-btn-update"
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '6px 12px', fontSize: 13 }}
        >
          <X size={14} /> Cancel
        </button>
      </div>

      <form onSubmit={form.handleSubmit}>
        {/* In-Card GSTIN & Live Captcha Auto-Fill Bar */}
        <CreateOrgCaptchaBar
          gstin={form.gstin}
          handleGstinChange={form.handleGstinChange}
          captchaBase64={form.captchaBase64}
          captchaInput={form.captchaInput}
          setCaptchaInput={form.setCaptchaInput}
          loadingCaptcha={form.loadingCaptcha}
          submittingGstDetails={form.submittingGstDetails}
          gstErrorMsg={form.gstErrorMsg}
          loadCaptcha={form.loadCaptcha}
          handleVerifyGstWithCaptcha={form.handleVerifyGstWithCaptcha}
        />

        {/* Section 1: Organisation & Legal Business Identity */}
        <div className="business-create-section">
          <div className="business-section-title">
            <Building2 size={16} color="var(--primary, #008069)" />
            <span>1. Legal Business Identity & Logo</span>
          </div>

          <OrganisationLogoUpload
            logo={form.logo}
            onChange={form.setLogo}
          />

          <div className="business-form-grid-3" style={{ marginBottom: 12 }}>
            <div className="business-field-group">
              <label className="business-field-label">Legal Entity Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => form.setName(e.target.value)}
                placeholder="e.g. Swastik Associates Pvt Ltd"
                required
                className="business-field-input"
              />
            </div>

            <div className="business-field-group">
              <label className="business-field-label">Trade / Brand Name</label>
              <input
                type="text"
                value={form.tradeName}
                onChange={(e) => form.setTradeName(e.target.value)}
                placeholder="e.g. Swastik Supermarket"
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
          </div>

          <div className="business-form-grid-2">
            <div className="business-field-group">
              <label className="business-field-label">Organisation Code</label>
              <input
                type="text"
                value={form.autoGenerateCode ? '' : form.code}
                onChange={(e) => form.setCode(e.target.value)}
                disabled={form.autoGenerateCode}
                placeholder={form.autoGenerateCode ? 'Auto-generated code' : 'e.g. ORG-1001'}
                className="business-field-input"
                style={form.autoGenerateCode ? { background: 'var(--bg-secondary)' } : {}}
              />
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--text-secondary)', marginTop: 4, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={form.autoGenerateCode}
                  onChange={(e) => form.setAutoGenerateCode(e.target.checked)}
                />
                Auto-generate Code
              </label>
            </div>

            <div className="business-field-group">
              <label className="business-field-label">Status</label>
              <Select
                options={[
                  { value: 'Active', label: 'Active' },
                  { value: 'Inactive', label: 'Inactive' },
                  { value: 'Pending Verification', label: 'Pending Verification' },
                ]}
                value={form.status}
                onChange={(val) => form.setStatus(Array.isArray(val) ? val[0] : val)}
              />
            </div>
          </div>
        </div>

        {/* Section 2: Communication & Statutory Information */}
        <div className="business-create-section">
          <div className="business-section-title">
            <ShieldCheck size={16} color="var(--primary, #008069)" />
            <span>2. Primary Communication & Statutory Information</span>
          </div>

          <div className="business-form-grid-2" style={{ marginBottom: 12 }}>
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

          <div className="business-form-grid-3">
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
                className="business-field-input"
                style={{ textTransform: 'uppercase' }}
              />
            </div>
          </div>
        </div>

        {/* Section 3: Multiple Operating Addresses */}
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

        {/* Section 6: Settlement & Payout Bank Accounts */}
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

        {/* Section 7: Remarks / Notes */}
        <div className="business-create-section">
          <div className="business-section-title">
            <MessageSquare size={16} color="var(--primary, #008069)" />
            <span>7. Remarks / Notes</span>
          </div>
          <textarea
            value={form.remarks}
            onChange={(e) => form.setRemarks(e.target.value)}
            placeholder="Enter any additional instructions, customer reference, or statutory notes..."
            rows={3}
            className="business-field-input"
            style={{ width: '100%', resize: 'vertical' }}
          />
        </div>

        {/* Bottom Form Actions */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24, paddingBottom: 24 }}>
          <button
            type="button"
            onClick={props.onCancel}
            disabled={form.submitting}
            className="business-btn-update"
            style={{ padding: '10px 20px' }}
          >
            Cancel
          </button>
          <button
            type="submit"
            id="btn-save-create-org"
            disabled={form.submitting || !form.name.trim()}
            className="business-btn-create"
            style={{ padding: '10px 24px', fontSize: 14 }}
          >
            {form.submitting ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Saving Organisation...
              </>
            ) : (
              <>
                <CheckCircle2 size={16} />
                Save & Create Organisation
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateOrganisationCardDesktop;
