import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, Trash2 } from 'lucide-react';
import { Button, Select, Input, DraftBanner, INDIAN_STATES_GST_OPTIONS } from '@geeksman/core-ui';
import { OrganisationFormPageProps } from './OrganisationFormPage.types';
import { BankAccountSectionMobile } from '../common/BankAccountSection';
import { OrganisationIdentitySection, LinkedContactsSection } from './common';
import { SharedStatutoryWarningBanner } from './common/TradeNameCombobox';
import { OrganisationLogoUpload } from './OrganisationLogoUpload';
import { orgFormStyles } from './OrganisationForm.styles';

export const OrganisationFormPageMobile: React.FC<OrganisationFormPageProps> = (props) => {
  const {
    isEdit, saving, code, setCode, autoGenerateCode,
    name, setName, logo = '', setLogo, constitutionType, setConstitutionType, constitutionOptions,
    organisationCategories = [], setOrganisationCategories, categoryOptions,
    businessCategory = '', setBusinessCategory, businessCategories = [], setBusinessCategories, businessCategoryOptions = [],
    mobileNo, setMobileNo, email, setEmail,
    gstin, setGstin, regType, setRegType, pan, setPan, placeOfSupply, setPlaceOfSupply,
    remarks, setRemarks, linkedContacts, setLinkedContacts,
    matchedPhoneContactsCount = 0, isPhoneSearching = false, updateLinkedContactRow, setPrimaryLinkedContact,
    bankAccounts = [], setBankAccounts,
    setShowCaptchaModal, handleSave, handleFormKeyDown, onCancel,
    masterCreateConfig, setMasterCreateConfig,
    masterCodeExists,
    isMasterValidatingCode,
    hasMasterValidatedCode,
    triggerCreateMaster, handleCreateMaster,
    handleClearForm,
    customTabs,
    activeTab,
    onTabChange,
    tabContent,
    saveButtonText
  } = props;

  const [draftContactName, setDraftContactName] = useState('');
  const [draftDesignation, setDraftDesignation] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');

  const handleAddDraftContact = () => {
    if (!draftContactName.trim()) return;
    setLinkedContacts(prev => [
      ...prev,
      {
        id: String(Date.now()),
        name: draftContactName.trim(),
        designation: draftDesignation.trim() || 'Key Contact',
        phone: draftPhone.trim(),
        email: draftEmail.trim()
      }
    ]);
    setDraftContactName('');
    setDraftDesignation('');
    setDraftPhone('');
    setDraftEmail('');
  };

  const handleRemoveContact = (index: number) => {
    setLinkedContacts(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div 
      onKeyDown={handleFormKeyDown}
      style={orgFormStyles.mobileContainer}
    >
      {/* Mobile Top Navigation */}
      <div style={orgFormStyles.mobileTopNav}>
        <button
          onClick={onCancel}
          style={orgFormStyles.mobileBackBtn}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={orgFormStyles.mobileTitle}>
            {isEdit ? 'Edit Organisation Profile' : 'Register New Organisation'}
          </h1>
          <p style={orgFormStyles.mobileSubtitle}>
            Corporate & linked personnel setup
          </p>
        </div>
      </div>

      {/* Draft Banner */}
      {(props.hasDraft || props.draftRestored) && props.discardDraft && (
        <DraftBanner
          draftTime={props.draftTime}
          onDiscard={props.discardDraft}
          onRestore={props.handleRestoreDraft}
        />
      )}

      {/* Custom Tabs Navigation (if provided) */}
      {customTabs && customTabs.length > 0 && (
        <div style={orgFormStyles.mobileTabsContainer}>
          {customTabs.map(tab => {
            const isActive = (activeTab || customTabs[0].id) === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange && onTabChange(tab.id)}
                style={isActive ? orgFormStyles.mobileTabBtnActive : orgFormStyles.mobileTabBtn}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Render Active Tab Content if non-default */}
      {activeTab && activeTab !== (customTabs?.[0]?.id || 'general') ? (
        <div style={{ width: '100%' }}>
          {tabContent?.[activeTab] || null}
        </div>
      ) : (
      /* Mobile Touch Input Stack */
      <div style={orgFormStyles.mobileInputStack}>
        {/* ── Organisation Identity & Legal Details (Canonical Shared Component) ── */}
        <OrganisationIdentitySection
          logo={logo}
          onLogoChange={setLogo}
          code={code}
          onCodeChange={setCode}
          autoGenerateCode={autoGenerateCode}
          onAutoGenerateCodeChange={props.setAutoGenerateCode}
          isEdit={isEdit}
          name={name}
          onNameChange={setName}
          tradeName={props.tradeName}
          onTradeNameChange={props.setTradeName}
          tradeNameOptions={props.additionalTradeNames}
          constitutionType={constitutionType}
          onConstitutionTypeChange={(val) => setConstitutionType(Array.isArray(val) ? val[0] : val)}
          constitutionOptions={constitutionOptions}
          organisationGroup={props.organisationGroup}
          onOrganisationGroupChange={props.setOrganisationGroup}
          groupOptions={props.groupOptions}
          parentCompany={props.parentCompany}
          onParentCompanyChange={props.setParentCompany}
          parentCompanyOptions={props.parentCompanyOptions}
          industry={props.industry}
          onIndustryChange={props.setIndustry}
          industryOptions={props.industryOptions}
          organisationCategories={organisationCategories}
          onOrganisationCategoriesChange={setOrganisationCategories}
          categoryOptions={categoryOptions}
          organisationType={props.organisationType}
          onOrganisationTypeChange={props.setOrganisationType}
          typeOptions={props.typeOptions}
          businessCategories={businessCategories}
          onBusinessCategoriesChange={setBusinessCategories}
          businessCategory={businessCategory}
          onBusinessCategoryChange={setBusinessCategory}
          businessCategoryOptions={businessCategoryOptions}
          pan={pan}
          onPanChange={setPan}
          hidePan={true}
          status={props.status}
          onStatusChange={props.setStatus}
          onTriggerCreateMaster={triggerCreateMaster}
          disabled={saving}
        />
        <SharedStatutoryWarningBanner matches={props.sharedStatutoryMatches || []} />

        {/* Statutory Info Mobile Section */}
        <div style={orgFormStyles.mobileSection}>
          <h3 style={orgFormStyles.mobileSectionTitle}>
            Statutory Information
          </h3>
          <div style={orgFormStyles.mobileSectionCol}>
            <div>
              <div style={orgFormStyles.mobileLabelRow}>
                <label style={orgFormStyles.labelStyle}>
                  GST No. (Statutory)
                </label>
                {setShowCaptchaModal && (
                  <button
                    type="button"
                    onClick={() => setShowCaptchaModal(true)}
                    style={orgFormStyles.mobileGovtApiBtn}
                  >
                    🔍 Govt API (Captcha)
                  </button>
                )}
              </div>
              <input
                type="text"
                value={gstin}
                onChange={e => setGstin(e.target.value.toUpperCase())}
                placeholder="e.g. 07AAAAA0000A1Z5"
                style={orgFormStyles.mobileSmallInput}
              />
            </div>
            <div>
              <label style={orgFormStyles.labelStyle}>
                Registration Type
              </label>
              <Select
                options={[
                  { value: 'Regular', label: 'Regular' },
                  { value: 'Composition', label: 'Composition' },
                  { value: 'Unregistered', label: 'Unregistered' },
                  { value: 'SEZ / Overseas', label: 'SEZ / Overseas' }
                ]}
                value={regType}
                onChange={(val) => setRegType(Array.isArray(val) ? val[0] : val)}
              />
            </div>
            <div>
              <label style={orgFormStyles.labelStyle}>
                PAN No.
              </label>
              <input
                type="text"
                value={pan}
                onChange={e => setPan(e.target.value.toUpperCase())}
                placeholder="e.g. AAAAA0000A"
                style={orgFormStyles.mobileSmallInput}
              />
            </div>
            <div>
              <label style={orgFormStyles.labelStyle}>
                Place of Supply (POS)
              </label>
              <Select
                options={props.stateOptions && props.stateOptions.length > 0 ? props.stateOptions : INDIAN_STATES_GST_OPTIONS}
                value={placeOfSupply}
                onChange={(val) => setPlaceOfSupply(Array.isArray(val) ? val[0] : val)}
              />
            </div>
          </div>
        </div>

        {/* Primary Communication Details Mobile Section */}
        <div style={orgFormStyles.mobileSection}>
          <h3 style={orgFormStyles.mobileSectionTitle}>
            Primary Communication Details
          </h3>
          <div style={orgFormStyles.mobileSectionCol}>
            <div>
              <div style={orgFormStyles.mobileLabelRow}>
                <label style={orgFormStyles.labelStyle}>
                  Primary Mobile / Phone
                </label>
                {isPhoneSearching && (
                  <span style={orgFormStyles.mobileSearchingText}>Searching...</span>
                )}
              </div>
              <input
                type="tel"
                value={mobileNo}
                onChange={e => setMobileNo(e.target.value)}
                placeholder="e.g. +91 9876543210"
                style={orgFormStyles.mobileSmallInput}
              />
              {matchedPhoneContactsCount > 0 && (
                <div style={orgFormStyles.mobileFoundMatchBanner}>
                  <span style={{ fontWeight: 700, color: '#059669' }}>✓</span>
                  <span>Found {matchedPhoneContactsCount} contact{matchedPhoneContactsCount > 1 ? 's' : ''} — linked below</span>
                </div>
              )}
            </div>
            <div>
              <label style={orgFormStyles.labelStyle}>
                Primary E-Mail ID
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. contact@domain.com"
                style={orgFormStyles.mobileSmallInput}
              />
            </div>
          </div>
        </div>

        {/* Linked Contacts Mobile Entry */}
        <div style={orgFormStyles.mobileSection}>
          <LinkedContactsSection
            contacts={linkedContacts}
            onChange={setLinkedContacts}
            disabled={saving}
          />
        </div>

        {/* Bank Information */}
        <div style={{ marginBottom: '1.25rem' }}>
          <BankAccountSectionMobile
            accounts={bankAccounts}
            onChange={setBankAccounts}
            defaultAccountHolderName={name}
          />
        </div>

        {/* Remarks */}
        <div>
          <label style={orgFormStyles.labelStyle}>
            Remarks / Notes
          </label>
          <textarea
            value={remarks}
            onChange={e => setRemarks(e.target.value)}
            placeholder="Notes or remarks..."
            rows={3}
            style={orgFormStyles.mobileTextarea}
          />
        </div>

      </div>
      )}

      {/* Fixed Sticky Mobile Bottom Bar */}
      <div style={orgFormStyles.mobileStickyBottomFixed}>
        {!isEdit && handleClearForm && (
          <Button variant="danger" onClick={handleClearForm} style={orgFormStyles.mobileStickyBtn}>
            Clear
          </Button>
        )}
        <Button variant="secondary" onClick={onCancel} style={orgFormStyles.mobileStickyBtn}>
          Cancel
        </Button>
        <Button variant="primary" onClick={handleSave} disabled={saving} style={{ flex: 2 }}>
          <Save size={16} style={{ marginRight: '6px' }} />
          {saving ? 'Saving...' : (saveButtonText || (isEdit ? 'Save Changes' : 'Save Profile'))}
        </Button>
      </div>

      {masterCreateConfig?.isOpen && (
        <>
          <div
            style={orgFormStyles.mobileModalOverlay}
            onClick={() => setMasterCreateConfig(null)}
          />
          <div
            style={orgFormStyles.mobileModalSheet}
          >
            <div style={orgFormStyles.mobileModalHeader}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#1f2937' }}>New {masterCreateConfig.label}</h3>
                <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Configure master on the fly</span>
              </div>
              <button onClick={() => setMasterCreateConfig(null)} style={orgFormStyles.mobileModalCloseBtn}>&times;</button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!masterCreateConfig.name.trim() || !masterCreateConfig.code.trim()) return;
                if (masterCodeExists) {
                  return;
                }
                const payload: any = {
                  code: masterCreateConfig.code,
                  name: masterCreateConfig.name,
                  description: masterCreateConfig.description,
                  sort_order: masterCreateConfig.sort_order,
                  status: masterCreateConfig.status
                };
                if (masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types') {
                  payload.owner_entity = 'ORGANISATION';
                }
                const newName = await handleCreateMaster(masterCreateConfig.type, payload);
                if (newName) {
                  masterCreateConfig.onSuccess(newName);
                }
                setMasterCreateConfig(null);
              }}
              style={orgFormStyles.mobileModalForm}
            >
              <div>
                <label style={orgFormStyles.mobileModalLabel}>Code *</label>
                <Input value={masterCreateConfig.code} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, code: e.target.value })} required />
                {isMasterValidatingCode && <span style={{ display: 'block', color: '#f59e0b', fontSize: '0.7rem' }}>Checking...</span>}
                {!isMasterValidatingCode && hasMasterValidatedCode && masterCodeExists && <span style={{ display: 'block', color: '#ef4444', fontSize: '0.7rem' }}>Code in use</span>}
              </div>
              <div>
                <label style={orgFormStyles.mobileModalLabel}>Name *</label>
                <Input value={masterCreateConfig.name} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, name: e.target.value })} required />
              </div>
              <div>
                <label style={orgFormStyles.mobileModalLabel}>Description</label>
                <Input value={masterCreateConfig.description} onChange={e => setMasterCreateConfig({ ...masterCreateConfig, description: e.target.value })} />
              </div>
              <div style={orgFormStyles.mobileModalActions}>
                <Button variant="danger" onClick={() => setMasterCreateConfig(null)} type="button">Cancel</Button>
                <Button variant="primary" type="submit" disabled={masterCodeExists || !masterCreateConfig.name.trim()}>Save</Button>
              </div>
            </form>
          </div>
        </>
      )}
    </div>
  );
};
