import React from 'react';
import { ConfirmModal } from '@geeksman/core-ui';
import { TradeNameCombobox, SharedStatutoryWarningBanner } from '../common/TradeNameCombobox';
import { CheckCircle2, RefreshCw, AlertCircle, ArrowLeft, ShieldCheck } from 'lucide-react';
import { UseQuickGstOnboardingFormReturn } from './useQuickGstOnboardingForm';
import { QuickGstOnboardingViewProps } from './quickGstOnboarding.helpers';
import { QuickGstTaxModeSteps } from './QuickGstTaxModeSteps';
import {
  OrganisationIdentitySection,
  PrimaryAddressSection,
  AuthorizedContactSection,
  LinkedContactsSection,
  DocumentAttachmentsSection,
} from '../common';
import { BankAccountSection } from '../../common/BankAccountSection';
import './ProfileAgentCards.css';

export const QuickGstOnboardingCardMobile: React.FC<
  QuickGstOnboardingViewProps<UseQuickGstOnboardingFormReturn>
> = ({
  form,
  isEdit = false,
  onDismiss,
}) => {
  if (!isEdit && form.step !== 'form') {
    return <QuickGstTaxModeSteps form={form} onDismiss={onDismiss} isMobile={true} />;
  }

  return (
    <div className="profile-card-container onboarding-card-mobile">
      <div className="onboarding-tax-header" style={{ marginBottom: 14, paddingBottom: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {!isEdit && (
            <button
              type="button"
              onClick={form.handleBackToOptions}
              className="onboarding-back-btn"
              title="Back"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div>
            <h2 className="onboarding-title">
              {isEdit ? 'Edit Business Profile' : 'Onboard New Business'}
            </h2>
            <p className="onboarding-subtitle">
              {isEdit
                ? 'Update legal, statutory & settlement details'
                : form.gstVerified
                ? `Verified GSTIN (${form.gstin})`
                : 'Complete identity, address & bank details'}
            </p>
          </div>
        </div>

        {onDismiss && (
          <button
            id="quick-gst-cancel-btn"
            type="button"
            onClick={onDismiss}
            className="onboarding-tax-btn-cancel"
          >
            Cancel
          </button>
        )}
      </div>

      {!isEdit && form.taxType === 'gst' && form.gstVerified && (
        <div className="onboarding-verified-banner">
          <div className="onboarding-verified-badge">
            <ShieldCheck size={16} color="var(--color-success)" />
            <span>
              Verified GSTIN: <code>{form.gstin}</code>
            </span>
          </div>
          <button
            type="button"
            onClick={() => form.setStep('gst-verify')}
            className="onboarding-reverify-btn"
          >
            Re-verify
          </button>
        </div>
      )}

      <form id="quick-gst-onboarding-form" onSubmit={form.handleSubmit}>
        <OrganisationIdentitySection
          logo={form.logo}
          onLogoChange={form.setLogo}
          code={form.code}
          onCodeChange={form.setCode}
          autoGenerateCode={form.autoGenerateCode}
          onAutoGenerateCodeChange={form.setAutoGenerateCode}
          name={form.name}
          onNameChange={form.setName}
          constitutionType={form.constitution}
          onConstitutionTypeChange={(c) => form.setConstitution(Array.isArray(c) ? c[0] : (c as string))}
          constitutionOptions={form.constitutionOptions}
          organisationGroup={form.organisationGroupId}
          onOrganisationGroupChange={(g) => form.setOrganisationGroupId(Array.isArray(g) ? g[0] : (g as string))}
          groupOptions={[{ value: '', label: 'Select Group (Optional)' }, ...form.groupOptions]}
          parentCompany={form.parentCompany}
          onParentCompanyChange={(p) => form.setParentCompany(Array.isArray(p) ? p[0] : (p as string))}
          parentCompanyOptions={form.parentCompanyOptions}
          industry={form.industry}
          onIndustryChange={(i) => form.setIndustry(Array.isArray(i) ? i[0] : (i as string))}
          industryOptions={form.industryOptions}
          organisationCategories={form.organisationCategories}
          onOrganisationCategoriesChange={form.setOrganisationCategories}
          categoryOptions={form.organisationCategoryOptions}
          organisationType={form.orgType}
          onOrganisationTypeChange={(t) => form.setOrgType(Array.isArray(t) ? t[0] : (t as string))}
          typeOptions={form.typeOptions}
          businessCategory={form.businessCategoryId}
          onBusinessCategoryChange={(b) => form.setBusinessCategoryId(Array.isArray(b) ? b[0] : (b as string))}
          businessCategories={form.businessCategories}
          onBusinessCategoriesChange={form.setBusinessCategories}
          businessCategoryOptions={[{ value: '', label: 'Select Category (Optional)' }, ...form.categoryOptions]}
          pan={form.pan}
          onPanChange={form.setPan}
          status={form.status}
          onStatusChange={(s) => form.setStatus(Array.isArray(s) ? s[0] : (s as string))}
          disabled={form.saving}
        />

        <PrimaryAddressSection
          addressLine1={form.addressLine1}
          onAddressLine1Change={form.setAddressLine1}
          addressLine2={form.addressLine2}
          onAddressLine2Change={form.setAddressLine2}
          city={form.city}
          onCityChange={form.setCity}
          district={form.district}
          onDistrictChange={form.setDistrict}
          state={form.state}
          onStateChange={(s) => form.setState(Array.isArray(s) ? s[0] : (s as string))}
          pinCode={form.pincode}
          onPinCodeChange={form.setPincode}
          additionalAddresses={form.additionalAddresses}
          onAdditionalAddressesChange={form.setAdditionalAddresses}
          disabled={form.saving}
        />

        <AuthorizedContactSection
          contactPerson={form.contactName}
          onContactPersonChange={form.setContactName}
          mobileNo={form.contactPhone}
          onMobileNoChange={form.setContactPhone}
          email={form.contactEmail}
          onEmailChange={form.setContactEmail}
          disabled={form.saving}
        />

        <LinkedContactsSection
          contacts={form.linkedContacts}
          onChange={form.setLinkedContacts}
          onSearchByPhone={form.searchCustomerByExactPhone}
          disabled={form.saving}
        />

        <div style={{ marginBottom: 16 }}>
          <BankAccountSection
            accounts={form.bankAccounts}
            onChange={form.setBankAccounts}
            defaultAccountHolderName={form.name}
            readonly={form.saving}
          />
        </div>

        <DocumentAttachmentsSection
          documents={form.documentAttachments}
          onDocumentsChange={form.setDocumentAttachments}
          documentTypeOptions={form.documentTypeOptions}
          disabled={form.saving}
        />

        {form.saveError && (
          <div className="onboarding-error-banner">
            <AlertCircle size={14} /> {form.saveError}
          </div>
        )}

        <div style={{ marginBottom: 14 }}>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
            Trade / Brand Name
          </label>
          <TradeNameCombobox
            value={form.tradeName}
            onChange={form.setTradeName}
            options={form.tradeNameOptions}
            placeholder="e.g. Swastik Foods"
          />
        </div>

        <SharedStatutoryWarningBanner matches={form.sharedStatutoryMatches} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
          <button
            id="quick-gst-submit-btn"
            type="submit"
            disabled={form.saving || !form.name.trim()}
            className="onboarding-submit-btn"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            {form.saving ? (
              <>
                <RefreshCw size={15} className="animate-spin" /> Saving...
              </>
            ) : (
              <>
                <CheckCircle2 size={15} /> {isEdit ? 'Save Changes' : 'Complete & Onboard Business'}
              </>
            )}
          </button>
        </div>
      </form>
      <ConfirmModal
        key={form.gstin || form.pan || 'quick-shared-statutory-mobile'}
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
