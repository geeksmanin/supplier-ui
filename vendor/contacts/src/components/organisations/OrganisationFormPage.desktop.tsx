import React from 'react';
import { ArrowLeft, Save } from 'lucide-react';
import { Button, Select, DraftBanner } from '@geeksman/core-ui';
import { BankAccountSectionDesktop } from '../common/BankAccountSection';
import { OfficialGstVerificationBox, OrganisationIdentitySection, LinkedContactsSection } from './common';
import { OrganisationAddressesSectionDesktop } from './common/OrganisationAddressesSection.desktop';
import { OrganisationDocumentsSectionDesktop, OrganisationFormModalsDesktop } from './common/OrganisationDocumentsAndModals.desktop';
import { SharedStatutoryWarningBanner } from './common/TradeNameCombobox';
import { LinkedContactItem, OrganisationFormPageProps, OrganisationFormPageDesktopProps } from './OrganisationFormPage.types';
import { orgFormStyles } from './OrganisationForm.styles';

export type { LinkedContactItem, OrganisationFormPageProps, OrganisationFormPageDesktopProps };

export const OrganisationFormPageDesktop: React.FC<OrganisationFormPageDesktopProps> = (props) => {
  const {
    isEdit, saving, code, setCode, autoGenerateCode, setAutoGenerateCode,
    name, setName, logo = '', setLogo, constitutionType, setConstitutionType, constitutionOptions, setConstitutionOptions,
    organisationGroup, setOrganisationGroup, groupOptions, setGroupOptions,
    parentCompany, setParentCompany, parentCompanyOptions,
    industry, setIndustry, industryOptions, setIndustryOptions,
    organisationCategories = [], setOrganisationCategories, categoryOptions, setCategoryOptions,
    organisationType, setOrganisationType, typeOptions, setTypeOptions,
    businessCategory = '', setBusinessCategory, businessCategories = [], setBusinessCategories, businessCategoryOptions = [],
    status, setStatus, mailingName, setMailingName,
    mobileNo, setMobileNo, email, setEmail,
    gstin, setGstin, handleGstinChange, fetchingGstDetails, gstVerifiedDetails, setShowCaptchaModal, regType, setRegType, pan, setPan, handlePanChange, placeOfSupply, setPlaceOfSupply,
    remarks, setRemarks, linkedContacts, setLinkedContacts,
    matchedPhoneContactsCount = 0, isPhoneSearching = false,
    additionalAddresses = [], addressTypeOptions,
    documentAttachments = [], documentTypeOptions,
    bankAccounts = [], setBankAccounts,
    handleSave, handleFormKeyDown, onCancel,
    masterCreateConfig, setMasterCreateConfig,
    triggerCreateMaster,
    hasDraft, handleRestoreDraft, draftRestored, draftTime, discardDraft,
    handleClearForm,
    organisationsList = [],
    captchaBase64, captchaInput, setCaptchaInput, loadingCaptcha, submittingGstDetails, gstErrorMsg, loadCaptcha, handleVerifyGstWithCaptcha,
    customTabs, activeTab, onTabChange, tabContent, saveButtonText,
    desktopDrafts,
  } = props;

  const { resetDraftFields, effectiveStateOptions } = desktopDrafts || { resetDraftFields: () => {}, effectiveStateOptions: props.stateOptions || [] };

  return (
    <div style={orgFormStyles.pageContainer}>
      <div style={orgFormStyles.headerContainer}>
        <div style={orgFormStyles.headerLeft}>
          <button onClick={onCancel} style={orgFormStyles.backBtn} title="Back to Organisations List (Esc)">
            <ArrowLeft size={18} />
          </button>
        </div>

        <div style={orgFormStyles.headerActions}>
          <OfficialGstVerificationBox
            variant="headerBar"
            gstin={gstin}
            onGstinChange={handleGstinChange ? handleGstinChange : (val) => setGstin(val.toUpperCase())}
            captchaBase64={captchaBase64}
            captchaInput={captchaInput || ''}
            onCaptchaInputChange={(val) => setCaptchaInput && setCaptchaInput(val)}
            loadingCaptcha={loadingCaptcha}
            submittingGstDetails={submittingGstDetails}
            gstVerified={!!gstVerifiedDetails}
            gstErrorMsg={gstErrorMsg}
            onRefreshCaptcha={loadCaptcha}
            onVerify={handleVerifyGstWithCaptcha}
            disabled={saving}
          />

          {!isEdit && handleClearForm && (
            <Button
              variant="danger"
              onClick={() => {
                resetDraftFields();
                handleClearForm();
              }}
              style={orgFormStyles.actionBtn}
            >
              Clear Form
            </Button>
          )}
          <Button variant="secondary" onClick={onCancel} style={orgFormStyles.actionBtn}>
            Cancel
          </Button>
          <Button variant="primary" onClick={handleSave} disabled={saving} style={orgFormStyles.saveBtn}>
            <Save size={14} style={orgFormStyles.saveIcon} />
            {saving ? 'Saving...' : (saveButtonText || 'Save Profile (Ctrl+S)')}
          </Button>
        </div>
      </div>

      <SharedStatutoryWarningBanner matches={props.sharedStatutoryMatches || []} />

      {gstVerifiedDetails && (
        <div style={{ ...orgFormStyles.gstVerifiedBox, margin: '0 0 12px 0', padding: '0.55rem 0.85rem', fontSize: '0.78rem', lineHeight: 1.35 }}>
          <div style={{ ...orgFormStyles.gstVerifiedHeader, marginBottom: '0.35rem' }}>
            <div style={orgFormStyles.gstVerifiedTitle}>
              ✓ {gstVerifiedDetails.is_official ? 'Official GST Portal Verified' : 'GST Live Information Available'}
            </div>
            {gstin.length === 15 && setShowCaptchaModal && (
              <button type="button" onClick={() => setShowCaptchaModal(true)} style={orgFormStyles.gstOfficialBtn}>
                🔍 Fetch Official GST Portal Data (Captcha)
              </button>
            )}
          </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem 1.25rem', color: '#14532d', alignItems: 'baseline' }}>
              <div><span style={orgFormStyles.boldText}>Legal:</span> {gstVerifiedDetails.legalName || gstVerifiedDetails.lgnm || gstVerifiedDetails.legal_name?.value || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Trade:</span> {gstVerifiedDetails.tradeName || gstVerifiedDetails.tradeNam || gstVerifiedDetails.trade_name?.value || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Additional Trade Names:</span> {gstVerifiedDetails.additional_trade_names?.value || (Array.isArray(props.additionalTradeNames) && props.additionalTradeNames.length > 0 ? props.additionalTradeNames.join(', ') : '—')}</div>
              <div><span style={orgFormStyles.boldText}>Constitution:</span> {gstVerifiedDetails.constitutionOfBusiness || gstVerifiedDetails.ctb || gstVerifiedDetails.constitution?.value || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Type:</span> {gstVerifiedDetails.taxpayerType || gstVerifiedDetails.dty || gstVerifiedDetails.tax_payer_type?.value || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Status:</span> {gstVerifiedDetails.status?.value || (typeof gstVerifiedDetails.status === 'string' ? gstVerifiedDetails.status : '') || gstVerifiedDetails.sts || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Reg Date:</span> {gstVerifiedDetails.registrationDate || gstVerifiedDetails.rgdt || gstVerifiedDetails.registration_date?.value || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Aadhaar:</span> {gstVerifiedDetails.aadhaarVerifiedFlag || gstVerifiedDetails.adhrVFlag || '—'}</div>
              <div><span style={orgFormStyles.boldText}>Jurisdiction:</span> {gstVerifiedDetails.stateJurisdiction || gstVerifiedDetails.stj || gstVerifiedDetails.state_jurisdiction?.value || '—'}</div>
              {(gstVerifiedDetails.principalAddress || gstVerifiedDetails.pradr?.adr || gstVerifiedDetails.principal_address?.value) && (
                <div style={{ flex: '1 1 100%' }}>
                  <span style={orgFormStyles.boldText}>Address:</span> {gstVerifiedDetails.principalAddress || gstVerifiedDetails.pradr?.adr || gstVerifiedDetails.principal_address?.value}
                </div>
              )}
            </div>
        </div>
      )}

      {customTabs && customTabs.length > 0 && (
        <div style={orgFormStyles.tabsNav}>
          {customTabs.map(tab => {
            const isActive = (activeTab || customTabs[0].id) === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange && onTabChange(tab.id)}
                style={{
                  ...orgFormStyles.tabBtn,
                  color: isActive ? '#2563eb' : '#64748b',
                  borderBottom: isActive ? '2px solid #2563eb' : '2px solid transparent',
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            );
          })}
        </div>
      )}

      {customTabs && activeTab && activeTab !== customTabs[0].id && tabContent && tabContent[activeTab] ? (
        <div onKeyDown={handleFormKeyDown} style={orgFormStyles.formCardWrap}>
          {tabContent[activeTab]}
        </div>
      ) : (
        <div onKeyDown={handleFormKeyDown} style={orgFormStyles.mainCard}>
          {!isEdit && (
            <DraftBanner
              hasDraft={!!hasDraft}
              draftTime={draftTime}
              onRestore={handleRestoreDraft}
              onDiscard={discardDraft}
            />
          )}

          <OrganisationIdentitySection
            logo={logo}
            onLogoChange={setLogo}
            code={code}
            onCodeChange={setCode}
            autoGenerateCode={autoGenerateCode}
            onAutoGenerateCodeChange={setAutoGenerateCode}
            isEdit={isEdit}
            name={name}
            onNameChange={setName}
            tradeName={props.tradeName}
            onTradeNameChange={props.setTradeName}
            tradeNameOptions={props.additionalTradeNames}
            mailingName={mailingName}
            onMailingNameChange={setMailingName}
            constitutionType={constitutionType}
            onConstitutionTypeChange={setConstitutionType}
            constitutionOptions={constitutionOptions}
            organisationGroup={organisationGroup}
            onOrganisationGroupChange={setOrganisationGroup}
            groupOptions={groupOptions}
            parentCompany={parentCompany}
            onParentCompanyChange={setParentCompany}
            parentCompanyOptions={parentCompanyOptions}
            {...(desktopDrafts?.parentSelectProps || {})}
            organisationsList={organisationsList}
            industry={industry}
            onIndustryChange={setIndustry}
            industryOptions={industryOptions}
            organisationCategories={organisationCategories}
            onOrganisationCategoriesChange={setOrganisationCategories}
            categoryOptions={categoryOptions}
            organisationType={organisationType}
            onOrganisationTypeChange={setOrganisationType}
            typeOptions={typeOptions}
            businessCategories={businessCategories}
            onBusinessCategoriesChange={setBusinessCategories}
            businessCategory={businessCategory}
            onBusinessCategoryChange={setBusinessCategory}
            businessCategoryOptions={businessCategoryOptions}
            pan={pan}
            onPanChange={handlePanChange ? handlePanChange : setPan}
            hidePan={true}
            status={status}
            onStatusChange={(val) => setStatus(Array.isArray(val) ? val[0] : val)}
            onTriggerCreateMaster={triggerCreateMaster}
            disabled={saving}
          />

          <div style={{ ...orgFormStyles.sectionDiv, display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '1.5rem', alignItems: 'start' }}>
            <div>
              <h3 style={orgFormStyles.sectionTitle}>Primary Communication Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <div style={orgFormStyles.flexBetweenRow}>
                    <label style={orgFormStyles.labelStyle}>Primary Mobile / Phone</label>
                    {isPhoneSearching && (
                      <span style={{ width: 64, height: 10, borderRadius: 4, backgroundColor: '#e2e8f0', display: 'inline-block' }} />
                    )}
                  </div>
                  <input
                    type="tel"
                    value={mobileNo}
                    onChange={e => setMobileNo(e.target.value)}
                    placeholder="e.g. +91 9876543210"
                    style={matchedPhoneContactsCount > 0 ? { ...orgFormStyles.inputStyle, border: '1px solid #10b981' } : orgFormStyles.inputStyle}
                  />
                  {matchedPhoneContactsCount > 0 && (
                    <div style={orgFormStyles.badgeSuccess}>
                      <span style={orgFormStyles.contactsMatchedCheck}>✓</span>
                      <span>Found {matchedPhoneContactsCount} existing contact{matchedPhoneContactsCount > 1 ? 's' : ''}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label style={orgFormStyles.labelStyle}>Primary E-Mail ID</label>
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="e.g. contact@swastik.com"
                    style={orgFormStyles.inputStyle}
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 style={orgFormStyles.sectionTitle}>Statutory Information</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1.1fr 0.85fr 0.9fr 1.15fr', gap: '0.75rem' }}>
                <div>
                  <label style={orgFormStyles.labelStyle}>GST No. (Statutory)</label>
                  <input
                    type="text"
                    value={gstin}
                    onChange={e => handleGstinChange(e.target.value)}
                    placeholder="e.g. 07AAAAA0000A1Z5"
                    style={fetchingGstDetails ? { ...orgFormStyles.inputStyle, border: '1px solid #3b82f6' } : orgFormStyles.inputStyle}
                  />
                </div>

                <div>
                  <label style={orgFormStyles.labelStyle}>Reg. Type</label>
                  <Select
                    options={[
                      { value: 'Regular', label: 'Regular' },
                      { value: 'Composition', label: 'Composition' },
                      { value: 'Unregistered', label: 'Unregistered' },
                      { value: 'SEZ / Overseas', label: 'SEZ / Overseas' }
                    ]}
                    value={regType}
                    onChange={(val) => setRegType(Array.isArray(val) ? val[0] : val)}
                    style={orgFormStyles.selectStyle}
                  />
                </div>

                <div>
                  <label style={orgFormStyles.labelStyle}>PAN No.</label>
                  <input
                    type="text"
                    value={pan}
                    onChange={e => handlePanChange ? handlePanChange(e.target.value) : setPan(e.target.value)}
                    placeholder="e.g. AAAAA0000A"
                    style={orgFormStyles.inputStyle}
                  />
                </div>

                <div>
                  <label style={orgFormStyles.labelStyle}>Place of Supply (POS)</label>
                  <Select
                    options={effectiveStateOptions}
                    value={placeOfSupply}
                    onChange={(val) => setPlaceOfSupply(Array.isArray(val) ? val[0] : val)}
                    style={orgFormStyles.selectStyle}
                  />
                </div>
              </div>
            </div>
          </div>

          {desktopDrafts && (
            <OrganisationAddressesSectionDesktop
              additionalAddresses={additionalAddresses}
              addressTypeOptions={addressTypeOptions}
              drafts={desktopDrafts}
            />
          )}

          {desktopDrafts && (
            <OrganisationDocumentsSectionDesktop
              documentAttachments={documentAttachments}
              documentTypeOptions={documentTypeOptions}
              masterCreateConfig={masterCreateConfig}
              setMasterCreateConfig={setMasterCreateConfig}
              drafts={desktopDrafts}
            />
          )}

          <div style={orgFormStyles.sectionDiv}>
            <LinkedContactsSection
              contacts={linkedContacts}
              onChange={setLinkedContacts}
              onSearchByPhone={props.searchContactsByPhone}
              onSearchContacts={props.searchContacts}
              disabled={saving}
            />
          </div>

          <div style={orgFormStyles.sectionDiv}>
            <BankAccountSectionDesktop accounts={bankAccounts} onChange={setBankAccounts} defaultAccountHolderName={name} />
          </div>

          <div style={orgFormStyles.sectionDiv}>
            <label style={orgFormStyles.labelStyle}>Remarks / Notes</label>
            <textarea
              value={remarks}
              onChange={e => setRemarks(e.target.value)}
              placeholder="Enter statutory notes or remarks..."
              rows={3}
              style={orgFormStyles.textarea}
            />
          </div>
        </div>
      )}

      {desktopDrafts && (
        <OrganisationFormModalsDesktop
          masterCreateConfig={masterCreateConfig}
          setMasterCreateConfig={setMasterCreateConfig}
          drafts={desktopDrafts}
        />
      )}
    </div>
  );
};
