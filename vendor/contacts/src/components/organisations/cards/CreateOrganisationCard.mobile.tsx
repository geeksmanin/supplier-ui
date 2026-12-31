import React, { useRef } from 'react';
import {
  Building2,
  Loader2,
  Camera,
} from 'lucide-react';
import {
  Select,
  DraftBanner,
  ConfirmModal,
  resolveMediaUrl,
} from '@geeksman/core-ui';
import { TradeNameCombobox, SharedStatutoryWarningBanner } from '../common/TradeNameCombobox';
import { CreateOrganisationCardMobileProps } from './CreateOrganisationCard.types';
import { CreateOrgMobileHeader } from './CreateOrgMobileHeader';
import { CreateOrgCaptchaBar } from './CreateOrgCaptchaBar';
import { CreateOrgCommunicationSection } from './CreateOrgCommunicationSection';
import { CreateOrgAddressesSection } from './CreateOrgAddressesSection';
import { CreateOrgDocumentsSection } from './CreateOrgDocumentsSection';
import { CreateOrgContactsSection } from './CreateOrgContactsSection';
import { CreateOrgBankAccountsSection } from './CreateOrgBankAccountsSection';
import { CreateOrgChatWizardMobile } from './CreateOrgChatWizard.mobile';
import '../BusinessWorkspace/BusinessWorkspace.css';

export const CreateOrganisationCardMobile: React.FC<CreateOrganisationCardMobileProps> = (props) => {
  const { form } = props;
  const fileInputRef = useRef<HTMLInputElement>(null);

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
      <CreateOrgMobileHeader form={form} />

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
                  loading="lazy"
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
                onChange={form.handleMobileLogoUpload}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={form.uploadingLogo}
                className="business-btn-update"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '5px 10px' }}
              >
                {form.uploadingLogo ? <Loader2 size={13} className="animate-spin" /> : <Camera size={13} />}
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
            <TradeNameCombobox
              value={form.tradeName}
              onChange={form.setTradeName}
              options={form.tradeNameOptions}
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

        {/* Primary Communication & Statutory */}
        <CreateOrgCommunicationSection
          phone={form.phone}
          setPhone={form.setPhone}
          email={form.email}
          setEmail={form.setEmail}
          gstin={form.gstin}
          handleGstinChange={form.handleGstinChange}
          regType={form.regType}
          setRegType={form.setRegType}
          pan={form.pan}
          setPan={form.setPan}
          placeOfSupply={form.placeOfSupply}
          setPlaceOfSupply={form.setPlaceOfSupply}
          mobile
        />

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
        <SharedStatutoryWarningBanner matches={form.sharedStatutoryMatches} />
      </form>
      <ConfirmModal
        key={form.gstin || form.pan || 'shared-statutory-mobile'}
        isOpen={form.showSharedConfirmModal}
        title="Shared GSTIN / PAN Confirmation"
        message={form.sharedConflictMessage}
        confirmText="Save Anyway"
        cancelText="Cancel"
        onConfirm={form.handleConfirmSharedStatutory}
        onCancel={() => form.setShowSharedConfirmModal(false)}
      />
    </div>
  );
};
