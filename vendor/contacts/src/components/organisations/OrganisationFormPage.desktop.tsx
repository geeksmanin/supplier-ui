import React, { useState } from 'react';
import { ArrowLeft, Save, Plus, Trash2, Users, UserCheck, ExternalLink, Building2, Edit2 } from 'lucide-react';
import { Button, Select, Input, DraftBanner, fetchPostalCodeDetails, INDIAN_STATES_GST_OPTIONS, findMatchingStateOption } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';
import { ContactsQuickMasterModal } from '../picklist/ContactsQuickMasterModal';
import { BankAccountSectionDesktop, BankAccountItem } from '../common/BankAccountSection';
import { OrganisationLogoUpload } from './OrganisationLogoUpload';
import { OfficialGstVerificationBox, OrganisationIdentitySection, LinkedContactsSection } from './common';
import { LinkedContactItem, OrganisationFormPageProps, OrganisationFormPageDesktopProps } from './OrganisationFormPage.types';
import { orgFormStyles } from './OrganisationForm.styles';

export type { LinkedContactItem, OrganisationFormPageProps, OrganisationFormPageDesktopProps };

export const OrganisationFormPageDesktop: React.FC<OrganisationFormPageDesktopProps> = (props) => {
  const {
    isEdit, saving, code, setCode, autoGenerateCode, setAutoGenerateCode,
    name, setName, logo = '', setLogo, constitutionType, setConstitutionType, constitutionOptions, setConstitutionOptions,
    organisationGroup, setOrganisationGroup, groupOptions, setGroupOptions,
    parentCompany, setParentCompany, parentCompanyOptions, asyncParentConfig,
    industry, setIndustry, industryOptions, setIndustryOptions,
    organisationCategories = [], setOrganisationCategories, categoryOptions, setCategoryOptions,
    organisationType, setOrganisationType, typeOptions, setTypeOptions,
    businessCategory = '', setBusinessCategory, businessCategories = [], setBusinessCategories, businessCategoryOptions = [], setBusinessCategoryOptions,
    onRefreshMasters,
    status, setStatus, mailingName, setMailingName,
    contactPerson, setContactPerson, contactPersonDesignation, setContactPersonDesignation,
    mobileNo, setMobileNo, email, setEmail, address, setAddress,
    gstin, setGstin, handleGstinChange, fetchingGstDetails, gstVerifiedDetails, setShowCaptchaModal, regType, setRegType, pan, setPan, handlePanChange, placeOfSupply, setPlaceOfSupply, stateOptions,
    remarks, setRemarks, linkedContacts, setLinkedContacts, existingContactsOptions,
    matchedPhoneContactsCount = 0, isPhoneSearching = false, updateLinkedContactRow, setPrimaryLinkedContact,
    additionalAddresses = [], setAdditionalAddresses, addressTypeOptions,
    documentAttachments = [], setDocumentAttachments, documentTypeOptions,
    bankAccounts = [], setBankAccounts,
    handleContactSearchBackend, handleSave, handleFormKeyDown, onCancel,
    masterCreateConfig, setMasterCreateConfig,
    masterCodeExists, setMasterCodeExists,
    isMasterValidatingCode, setIsMasterValidatingCode,
    hasMasterValidatedCode, setHasMasterValidatedCode,
    triggerCreateMaster, handleCreateMaster,
    hasDraft, handleRestoreDraft, draftRestored, draftTime, discardDraft,
    handleClearForm,
    organisationsList = [],
    captchaBase64,
    captchaInput,
    setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    handleVerifyGstWithCaptcha,
    customTabs,
    activeTab,
    onTabChange,
    tabContent,
    saveButtonText
  } = props;

  const { createItem } = usePicklistMaster();

  // Inline Draft State for Adding Linked Contact Persons
  const [draftContactName, setDraftContactName] = useState('');
  const [draftDesignation, setDraftDesignation] = useState('');
  const [draftDepartment, setDraftDepartment] = useState('');
  const [draftPhone, setDraftPhone] = useState('');
  const [draftEmail, setDraftEmail] = useState('');
  const [draftIsPrimary, setDraftIsPrimary] = useState(false);
  const [draftCreateNewContact, setDraftCreateNewContact] = useState(true);

  // Inline Master Creation Modal States
  const [showAddAddrTypeModal, setShowAddAddrTypeModal] = useState(false);
  const [newAddrTypeName, setNewAddrTypeName] = useState('');
  const [addingAddrType, setAddingAddrType] = useState(false);

  const [showAddDocTypeModal, setShowAddDocTypeModal] = useState(false);
  const [newDocTypeName, setNewDocTypeName] = useState('');
  const [addingDocType, setAddingDocType] = useState(false);

  const [showAddContactModal, setShowAddContactModal] = useState(false);
  const [newContactName, setNewContactName] = useState('');
  const [newContactPhone, setNewContactPhone] = useState('');
  const [newContactEmail, setNewContactEmail] = useState('');
  const [newContactDesignation, setNewContactDesignation] = useState('');
  const [newContactDepartment, setNewContactDepartment] = useState('');
  const [addingContact, setAddingContact] = useState(false);

  const handleCreateBasicContact = () => {
    if (!newContactName.trim()) return;
    const newContactItem: LinkedContactItem = {
      name: newContactName.trim(),
      designation: newContactDesignation.trim() || 'Key Contact',
      department: newContactDepartment.trim() || 'General',
      phone: newContactPhone.trim(),
      email: newContactEmail.trim(),
      is_primary: false,
      create_new_contact: true
    };
    setLinkedContacts(prev => [...prev, newContactItem]);
    setShowAddContactModal(false);
    setNewContactName('');
    setNewContactPhone('');
    setNewContactEmail('');
    setNewContactDesignation('');
    setNewContactDepartment('');
  };

  const handleCreateAddrType = async () => {
    if (!newAddrTypeName.trim()) return;
    setAddingAddrType(true);
    try {
      const code = newAddrTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/address-types', {
        code,
        name: newAddrTypeName.trim(),
        status: 'ACTIVE'
      });
      const newOpt = { value: newAddrTypeName.trim(), label: newAddrTypeName.trim() };
      if (props.setAddressTypeOptions) {
        props.setAddressTypeOptions(prev => [...prev, newOpt]);
      }
      setDraftAddrType(newAddrTypeName.trim());
      setNewAddrTypeName('');
      setShowAddAddrTypeModal(false);
    } catch (err) {
      console.error('Failed to create address type:', err);
    } finally {
      setAddingAddrType(false);
    }
  };

  const handleCreateDocType = async () => {
    if (!newDocTypeName.trim()) return;
    setAddingDocType(true);
    try {
      const code = newDocTypeName.trim().toUpperCase().replace(/[^A-Z0-9]/g, '_');
      await createItem('/contacts/document-types', {
        code,
        name: newDocTypeName.trim(),
        status: 'ACTIVE'
      });
      const newOpt = { value: newDocTypeName.trim(), label: newDocTypeName.trim() };
      if (props.setDocumentTypeOptions) {
        props.setDocumentTypeOptions(prev => [...prev, newOpt]);
      }
      setDraftDocType(newDocTypeName.trim());
      setNewDocTypeName('');
      setShowAddDocTypeModal(false);
    } catch (err) {
      console.error('Failed to create document type:', err);
    } finally {
      setAddingDocType(false);
    }
  };

  // Inline Draft State for Adding Additional Addresses
  const [draftAddrType, setDraftAddrType] = useState('');
  const [draftAddrLine, setDraftAddrLine] = useState('');
  const [draftAddrLine2, setDraftAddrLine2] = useState('');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState('');
  const [draftAddrCity, setDraftAddrCity] = useState('');
  const [draftAddrState, setDraftAddrState] = useState('');
  const [draftAddrPin, setDraftAddrPin] = useState('');
  const [availableAreas, setAvailableAreas] = useState<string[]>([]);
  const [availableDistricts, setAvailableDistricts] = useState<string[]>([]);
  const [loadingPostal, setLoadingPostal] = useState(false);

  const effectiveStateOptions = props.stateOptions && props.stateOptions.length > 0 ? props.stateOptions : INDIAN_STATES_GST_OPTIONS;

  const handlePincodeChange = async (pinValue: string) => {
    const cleanPin = pinValue.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleanPin);

    if (cleanPin.length === 6) {
      setLoadingPostal(true);
      try {
        const details = await fetchPostalCodeDetails(cleanPin);
        if (details) {
          if (details.districts && details.districts.length > 0) {
            setAvailableDistricts(details.districts);
            setDraftAddrDistrict(details.districts[0]);
          } else if (details.city) {
            setDraftAddrDistrict(details.city);
          }
          if (details.city) setDraftAddrCity(details.city);
          if (details.state) {
            const matched = findMatchingStateOption(details.state, effectiveStateOptions);
            if (matched) {
              setDraftAddrState(matched.value);
            } else {
              setDraftAddrState(details.state);
            }
          }
          if (details.areas && details.areas.length > 0) {
            setAvailableAreas(details.areas);
            if (!draftAddrLine2) {
              setDraftAddrLine2(details.areas[0]);
            }
          }
        }
      } finally {
        setLoadingPostal(false);
      }
    } else {
      setAvailableAreas([]);
      setAvailableDistricts([]);
    }
  };

  // Inline Draft State for Adding / Editing Addresses
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);

  const handleEditAddress = (index: number) => {
    const addr = additionalAddresses[index];
    if (!addr) return;
    setEditingAddressIndex(index);
    setDraftAddrType(addr.type || '');
    setDraftAddrLine(addr.line1 || '');
    setDraftAddrLine2(addr.line2 || '');
    setDraftAddrDistrict(addr.district || '');
    setDraftAddrCity(addr.city || '');
    setDraftAddrState(addr.state || '');
    setDraftAddrPin(addr.pinCode || '');
    if (addr.district && !availableDistricts.includes(addr.district)) {
      setAvailableDistricts(prev => [addr.district!, ...prev]);
    } else if (addr.city && !availableDistricts.includes(addr.city)) {
      setAvailableDistricts(prev => [addr.city, ...prev]);
    }
    if (addr.line2 && !availableAreas.includes(addr.line2)) {
      setAvailableAreas(prev => [addr.line2, ...prev]);
    }
  };

  const handleCancelAddressEdit = () => {
    setEditingAddressIndex(null);
    setDraftAddrType('');
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
  };

  const handleSaveAddress = () => {
    if (!draftAddrLine.trim()) return;
    const selectedType = draftAddrType || (addressTypeOptions && addressTypeOptions.length > 0 ? addressTypeOptions[0].value : 'General Address');
    
    if (editingAddressIndex !== null) {
      if (setAdditionalAddresses) {
        setAdditionalAddresses(prev => prev.map((item, idx) => {
          if (idx !== editingAddressIndex) return item;
          return {
            ...item,
            type: selectedType,
            line1: draftAddrLine.trim(),
            line2: draftAddrLine2.trim(),
            district: draftAddrDistrict.trim(),
            city: draftAddrCity.trim(),
            state: draftAddrState.trim(),
            pinCode: draftAddrPin.trim()
          };
        }));
      }
      setEditingAddressIndex(null);
    } else {
      const newAddr = {
        id: String(Date.now()),
        type: selectedType,
        line1: draftAddrLine.trim(),
        line2: draftAddrLine2.trim(),
        district: draftAddrDistrict.trim(),
        city: draftAddrCity.trim(),
        state: draftAddrState.trim(),
        pinCode: draftAddrPin.trim()
      };
      if (setAdditionalAddresses) {
        setAdditionalAddresses(prev => [...prev, newAddr]);
      }
    }
    setDraftAddrType('');
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrDistrict('');
    setDraftAddrCity('');
    setDraftAddrState('');
    setDraftAddrPin('');
  };

  const handleAddAddress = handleSaveAddress;

  const handleRemoveAddress = (index: number) => {
    if (setAdditionalAddresses) {
      setAdditionalAddresses(prev => prev.filter((_, i) => i !== index));
    }
    if (editingAddressIndex === index) {
      handleCancelAddressEdit();
    } else if (editingAddressIndex !== null && editingAddressIndex > index) {
      setEditingAddressIndex(editingAddressIndex - 1);
    }
  };

  // Inline Draft State for Uploading Document Attachments
  const [draftDocName, setDraftDocName] = useState('');
  const [draftDocType, setDraftDocType] = useState('');
  const [draftDocNumber, setDraftDocNumber] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDraftDocFile(file);
      if (!draftDocName) {
        setDraftDocName(file.name);
      }
    }
  };

  const handleAddDocument = () => {
    if (!draftDocName.trim() && !draftDocFile) return;
    const fileName = draftDocFile ? draftDocFile.name : draftDocName.trim();
    const fileSizeFormatted = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : 'N/A';
    const selectedDocType = draftDocType || (documentTypeOptions && documentTypeOptions.length > 0 ? documentTypeOptions[0].value : 'Document');
    const newDoc = {
      id: String(Date.now()),
      name: fileName,
      docType: selectedDocType,
      fileSize: fileSizeFormatted,
      number: draftDocNumber,
      uploadedAt: new Date().toISOString().split('T')[0]
    };
    if (setDocumentAttachments) {
      setDocumentAttachments(prev => [...prev, newDoc]);
    }
    setDraftDocName('');
    setDraftDocNumber('');
    setDraftDocFile(null);
  };

  const handleRemoveDocument = (index: number) => {
    if (setDocumentAttachments) {
      setDocumentAttachments(prev => prev.filter((_, i) => i !== index));
    }
  };

  const handleAddDraftContact = () => {
    if (!draftContactName.trim()) return;
    const newContact: LinkedContactItem = {
      id: String(Date.now()),
      name: draftContactName.trim(),
      designation: draftDesignation.trim() || 'Key Contact',
      department: draftDepartment.trim() || 'General',
      phone: draftPhone.trim(),
      email: draftEmail.trim(),
      is_primary: draftIsPrimary,
      create_new_contact: draftCreateNewContact
    };

    setLinkedContacts(prev => [...prev, newContact]);
    setDraftContactName('');
    setDraftDesignation('');
    setDraftDepartment('');
    setDraftPhone('');
    setDraftEmail('');
    setDraftIsPrimary(false);
    setDraftCreateNewContact(true);
  };

  const handleRemoveContact = (index: number) => {
    setLinkedContacts(prev => prev.filter((_, i) => i !== index));
  };

  const handleSelectExistingContact = (val: string | string[]) => {
    const selectedVal = Array.isArray(val) ? val[0] : val;
    setDraftContactName(selectedVal);
    setDraftCreateNewContact(false);
    const found = existingContactsOptions.find(c => c.value === selectedVal || c.label === selectedVal);
    if (found) {
      if (found.phone) setDraftPhone(found.phone);
      if (found.email) setDraftEmail(found.email);
    }
  };

  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);

  const handleKeyDownContactSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!existingContactsOptions.length || !showDropdown) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < existingContactsOptions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : existingContactsOptions.length - 1));
    } else if (e.key === 'Enter') {
      if (highlightedIndex >= 0 && highlightedIndex < existingContactsOptions.length) {
        e.preventDefault();
        const selected = existingContactsOptions[highlightedIndex];
        handleSelectExistingContact(selected.value);
        setDraftContactName(selected.value);
        setShowDropdown(false);
        setHighlightedIndex(-1);
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setHighlightedIndex(-1);
    }
  };

  return (
    <div style={orgFormStyles.pageContainer}>
      {/* Sticky Header Bar */}
      <div style={orgFormStyles.headerContainer}>
        <div style={orgFormStyles.headerLeft}>
          <button
            onClick={onCancel}
            style={orgFormStyles.backBtn}
            title="Back to Organisations List (Esc)"
          >
            <ArrowLeft size={18} />
          </button>
        </div>

        {/* Right Side: GSTIN Auto-fill to the left of Clear, Cancel, Save Buttons */}
        <div style={orgFormStyles.headerActions}>
          {/* GSTIN Auto-fill Bar placed in the top action bar to save vertical space */}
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
                setDraftAddrType('');
                setDraftAddrLine('');
                setDraftAddrLine2('');
                setDraftAddrCity('');
                setDraftAddrState('');
                setDraftAddrPin('');
                setAvailableAreas([]);
                setAvailableDistricts([]);
                setDraftDocName('');
                setDraftDocType('');
                setDraftDocNumber('');
                setDraftDocFile(null);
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

      {/* Optional Custom Tabs Navigation */}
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

      {/* Main Form or Extra Tab Content */}
      {customTabs && activeTab && activeTab !== customTabs[0].id && tabContent && tabContent[activeTab] ? (
        <div onKeyDown={handleFormKeyDown} style={orgFormStyles.formCardWrap}>
          {tabContent[activeTab]}
        </div>
      ) : (
        /* Main Form Container */
        <div 
          onKeyDown={handleFormKeyDown}
          style={orgFormStyles.mainCard}
        >

        {(hasDraft || draftRestored) && discardDraft && (
          <div style={orgFormStyles.bannerWrap}>
            <DraftBanner
              draftTime={draftTime}
              onDiscard={discardDraft}
              onRestore={handleRestoreDraft}
            />
          </div>
        )}

        {/* ── Organisation Identity & Legal Details (Canonical Shared Component) ── */}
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
          constitutionType={constitutionType}
          onConstitutionTypeChange={(val) => setConstitutionType(Array.isArray(val) ? val[0] : val)}
          constitutionOptions={constitutionOptions}
          organisationGroup={organisationGroup}
          onOrganisationGroupChange={(val) => setOrganisationGroup(Array.isArray(val) ? val[0] : val)}
          groupOptions={groupOptions.length > 0 ? groupOptions : [{ value: 'Default Group', label: 'Default Group' }]}
          parentCompany={parentCompany}
          onParentCompanyChange={(val) => setParentCompany(Array.isArray(val) ? val[0] : val)}
          parentCompanyOptions={parentCompanyOptions}
          asyncParentConfig={asyncParentConfig}
          organisationsList={organisationsList}
          industry={industry}
          onIndustryChange={(val) => setIndustry(Array.isArray(val) ? val[0] : val)}
          industryOptions={industryOptions.length > 0 ? industryOptions : [{ value: 'IT & Software', label: 'IT & Software' }, { value: 'Manufacturing', label: 'Manufacturing' }]}
          organisationCategories={organisationCategories}
          onOrganisationCategoriesChange={setOrganisationCategories}
          categoryOptions={categoryOptions.length > 0 ? categoryOptions : [{ value: 'Enterprise', label: 'Enterprise' }, { value: 'SMB', label: 'SMB' }]}
          organisationType={organisationType}
          onOrganisationTypeChange={(val) => setOrganisationType(Array.isArray(val) ? val[0] : val)}
          typeOptions={typeOptions.length > 0 ? typeOptions : [{ value: 'Solution Partner', label: 'Solution Partner' }, { value: 'Vendor', label: 'Vendor' }, { value: 'Customer', label: 'Customer' }]}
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

        {/* Contact & Communication Section */}
        <div style={orgFormStyles.sectionDiv}>
          <h3 style={orgFormStyles.sectionTitle}>
            Primary Communication Details
          </h3>
          <div style={orgFormStyles.fieldGrid}>
            {/* Primary Mobile / Phone */}
            <div>
              <div style={orgFormStyles.flexBetweenRow}>
                <label style={orgFormStyles.labelStyle}>
                  Primary Mobile / Phone
                </label>
                {isPhoneSearching && (
                  <span style={orgFormStyles.contactsSearchIndicator}>Searching contacts...</span>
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
                  <span>Found {matchedPhoneContactsCount} existing contact{matchedPhoneContactsCount > 1 ? 's' : ''} with this number — automatically linked below</span>
                </div>
              )}
            </div>

            {/* Primary E-Mail ID */}
            <div>
              <label style={orgFormStyles.labelStyle}>
                Primary E-Mail ID
              </label>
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

        {/* Statutory Information Section (from Spreadsheet Specification) */}
        <div style={orgFormStyles.sectionDiv}>
          <h3 style={orgFormStyles.sectionTitle}>
            Statutory Information
          </h3>
          <div style={orgFormStyles.fourColGrid}>
            {/* GST No. */}
            <div>
              <div style={orgFormStyles.flexBetweenRow}>
                <label style={orgFormStyles.labelStyle}>
                  GST No. (Statutory)
                </label>
              </div>
              <input
                type="text"
                value={gstin}
                onChange={e => handleGstinChange(e.target.value)}
                placeholder="e.g. 07AAAAA0000A1Z5"
                style={fetchingGstDetails ? { ...orgFormStyles.inputStyle, border: '1px solid #3b82f6' } : orgFormStyles.inputStyle}
              />
            </div>

            {/* Registration Type */}
            <div>
              <label style={orgFormStyles.labelStyle}>
                Registration Type (Reg. Type)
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

            {/* PAN No */}
            <div>
              <label style={orgFormStyles.labelStyle}>
                PAN No.
              </label>
              <input
                type="text"
                value={pan}
                onChange={e => handlePanChange ? handlePanChange(e.target.value) : setPan(e.target.value)}
                placeholder="e.g. AAAAA0000A"
                style={orgFormStyles.inputStyle}
              />
            </div>

            {/* Place of Supply (POS) */}
            <div>
              <label style={orgFormStyles.labelStyle}>
                Place of Supply (POS)
              </label>
              <Select
                options={effectiveStateOptions}
                value={placeOfSupply}
                onChange={(val) => setPlaceOfSupply(Array.isArray(val) ? val[0] : val)}
              />
            </div>
          </div>

          {/* Informative GST Verification Details Display Card (No Auto-Fill) */}
          {gstVerifiedDetails && (
            <div style={orgFormStyles.gstVerifiedBox}>
              <div style={orgFormStyles.gstVerifiedHeader}>
                <div style={orgFormStyles.gstVerifiedTitle}>
                  ✓ {gstVerifiedDetails.is_official ? 'Official GST Portal Verified' : 'GST Live Information Available'}
                </div>
                {gstin.length === 15 && setShowCaptchaModal && (
                  <button
                    type="button"
                    onClick={() => setShowCaptchaModal(true)}
                    style={orgFormStyles.gstOfficialBtn}
                  >
                    🔍 Fetch Official GST Portal Data (Captcha)
                  </button>
                )}
              </div>
              <div style={orgFormStyles.gstGrid}>
                <div><span style={orgFormStyles.boldText}>Legal Name:</span> {gstVerifiedDetails.legalName || gstVerifiedDetails.lgnm || gstVerifiedDetails.legal_name?.value || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Trade Name:</span> {gstVerifiedDetails.tradeName || gstVerifiedDetails.tradeNam || gstVerifiedDetails.trade_name?.value || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Constitution:</span> {gstVerifiedDetails.constitutionOfBusiness || gstVerifiedDetails.ctb || gstVerifiedDetails.constitution?.value || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Taxpayer Type:</span> {gstVerifiedDetails.taxpayerType || gstVerifiedDetails.dty || gstVerifiedDetails.tax_payer_type?.value || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Status:</span> {gstVerifiedDetails.status?.value || (typeof gstVerifiedDetails.status === 'string' ? gstVerifiedDetails.status : '') || gstVerifiedDetails.sts || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Reg Date:</span> {gstVerifiedDetails.registrationDate || gstVerifiedDetails.rgdt || gstVerifiedDetails.registration_date?.value || '—'}</div>
                <div><span style={orgFormStyles.boldText}>Aadhaar Verified:</span> {gstVerifiedDetails.aadhaarVerifiedFlag || gstVerifiedDetails.adhrVFlag || '—'}</div>
                <div><span style={orgFormStyles.boldText}>State Jurisdiction:</span> {gstVerifiedDetails.stateJurisdiction || gstVerifiedDetails.stj || gstVerifiedDetails.state_jurisdiction?.value || '—'}</div>
                {(gstVerifiedDetails.principalAddress || gstVerifiedDetails.pradr?.adr || gstVerifiedDetails.principal_address?.value) && (
                  <div style={orgFormStyles.fullGridCol}>
                    <span style={orgFormStyles.boldText}>Principal Address:</span> {gstVerifiedDetails.principalAddress || gstVerifiedDetails.pradr?.adr || gstVerifiedDetails.principal_address?.value}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Multiple Additional Addresses Section (Positioned Below Statutory Information) */}
        <div style={orgFormStyles.sectionDiv}>
          <h3 style={orgFormStyles.sectionTitle}>
            Multiple Additional Addresses (Branch, Shipping, Warehouse)
          </h3>
          <div style={orgFormStyles.inlineBox}>
            {editingAddressIndex !== null && (
              <div style={orgFormStyles.editingBanner}>
                <span>✏️ Editing Address #{editingAddressIndex + 1} ({additionalAddresses[editingAddressIndex]?.type || 'Address'})</span>
                <button
                  type="button"
                  onClick={handleCancelAddressEdit}
                  style={orgFormStyles.editingCancelBtn}
                >
                  Cancel Edit
                </button>
              </div>
            )}
            <div style={orgFormStyles.entryBar}>
              {/* 1. Address Type */}
              <div style={orgFormStyles.fieldCol180}>
                <Select
                  placeholder="Address Type"
                  options={[
                    ...(addressTypeOptions || []),
                    { value: '__ADD_NEW_ADDRESS_TYPE__', label: '➕ Add New Address Type...' }
                  ]}
                  value={draftAddrType}
                  onChange={(val) => {
                    const selected = Array.isArray(val) ? val[0] : val;
                    if (selected === '__ADD_NEW_ADDRESS_TYPE__') {
                      setShowAddAddrTypeModal(true);
                    } else {
                      setDraftAddrType(selected);
                    }
                  }}
                />
              </div>

              {/* 2. Pincode First - Triggers autofill of State, City, and Area options */}
              <div style={orgFormStyles.fieldCol120}>
                <input
                  type="text"
                  value={draftAddrPin}
                  onChange={e => handlePincodeChange(e.target.value)}
                  placeholder="Pincode"
                  maxLength={6}
                  style={{
                    ...orgFormStyles.postalInput,
                    border: `1px solid ${loadingPostal ? '#3b82f6' : draftAddrPin.length === 6 ? '#22c55e' : '#cbd5e1'}`,
                  }}
                />
                {loadingPostal && (
                  <span style={orgFormStyles.statusIconPending}>⏳</span>
                )}
                {!loadingPostal && draftAddrPin.length === 6 && (
                  <span style={orgFormStyles.statusIconSuccess}>✓</span>
                )}
              </div>

              {/* 3. State Dropdown (Complete 37 Indian States) */}
              <div style={orgFormStyles.fieldCol175}>
                <Select
                  placeholder="State"
                  options={effectiveStateOptions}
                  value={draftAddrState}
                  onChange={(val) => setDraftAddrState(Array.isArray(val) ? val[0] : val)}
                />
              </div>

              {/* 4. District (Dropdown if districts found; or input) */}
              {availableDistricts.length > 0 ? (
                <div style={orgFormStyles.fieldFlex130}>
                  <Select
                    placeholder="District"
                    options={availableDistricts.map(d => ({ value: d, label: d }))}
                    value={draftAddrDistrict}
                    onChange={(val) => setDraftAddrDistrict(Array.isArray(val) ? val[0] : val)}
                    onCreateOption={(newVal) => setDraftAddrDistrict(newVal.trim())}
                    createOptionText={(term) => `Use: "${term}"`}
                  />
                </div>
              ) : (
                <input
                  type="text"
                  value={draftAddrDistrict}
                  onChange={e => setDraftAddrDistrict(e.target.value)}
                  placeholder="District"
                  style={orgFormStyles.smallInputFlex1}
                />
              )}

              {/* 5. City */}
              <input
                type="text"
                value={draftAddrCity}
                onChange={e => setDraftAddrCity(e.target.value)}
                placeholder="City"
                style={orgFormStyles.smallInputFlex1}
              />

              {/* 5. Area / Locality (Expanding Custom Dropdown with all Pincode Areas) */}
              <div style={orgFormStyles.fieldFlex2}>
                <Select
                  placeholder="Area / Locality"
                  options={availableAreas.map(a => ({ value: a, label: a }))}
                  value={draftAddrLine2}
                  onChange={(val) => setDraftAddrLine2(Array.isArray(val) ? val[0] : val)}
                  onCreateOption={(newVal) => {
                    const trimmed = newVal.trim();
                    if (trimmed) {
                      if (!availableAreas.includes(trimmed)) {
                        setAvailableAreas(prev => [trimmed, ...prev]);
                      }
                      setDraftAddrLine2(trimmed);
                    }
                  }}
                  createOptionText={(term) => `Use custom area: "${term}"`}
                  clearable
                />
              </div>

              {/* 6. Address Line 1 */}
              <input
                type="text"
                value={draftAddrLine}
                onChange={e => setDraftAddrLine(e.target.value)}
                placeholder="Building, Street Address"
                style={orgFormStyles.smallInputFlex25}
              />

              {/* 7. Action Button */}
              <div style={orgFormStyles.inlineAddBtnWrap}>
                <button
                  type="button"
                  onClick={handleSaveAddress}
                  style={editingAddressIndex !== null ? orgFormStyles.primaryBtnUpdate : orgFormStyles.primaryBtnAdd}
                >
                  {editingAddressIndex !== null ? '✓ Update Address' : '+ Add Address'}
                </button>
                {editingAddressIndex !== null && (
                  <button
                    type="button"
                    onClick={handleCancelAddressEdit}
                    style={orgFormStyles.actionBtn}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            {additionalAddresses.length > 0 && (
              <table style={orgFormStyles.table}>
                <thead>
                  <tr style={orgFormStyles.tableHeaderRow}>
                    <th style={orgFormStyles.th}>Type</th>
                    <th style={orgFormStyles.th}>Address</th>
                    <th style={orgFormStyles.th}>Area</th>
                    <th style={orgFormStyles.th}>State</th>
                    <th style={orgFormStyles.th}>District</th>
                    <th style={orgFormStyles.th}>City</th>
                    <th style={orgFormStyles.th}>Pincode</th>
                    <th style={orgFormStyles.thRight}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {additionalAddresses.map((addr, idx) => (
                    <tr
                      key={addr.id || idx}
                      style={{
                        ...orgFormStyles.tr,
                        backgroundColor: editingAddressIndex === idx ? '#f0f9ff' : 'transparent',
                        transition: 'background-color 0.2s'
                      }}
                    >
                      <td style={orgFormStyles.tdBold}>{addr.type}</td>
                      <td style={orgFormStyles.td}>{addr.line1}</td>
                      <td style={orgFormStyles.td}>{addr.line2 || '—'}</td>
                      <td style={orgFormStyles.td}>{addr.state || '—'}</td>
                      <td style={orgFormStyles.td}>{addr.district || '—'}</td>
                      <td style={orgFormStyles.td}>{addr.city || '—'}</td>
                      <td style={orgFormStyles.td}>{addr.pinCode || '—'}</td>
                      <td style={orgFormStyles.tdRight}>
                        <div style={orgFormStyles.tableActionRow}>
                          <button
                            type="button"
                            onClick={() => handleEditAddress(idx)}
                            title="Edit Address"
                            aria-label={`Edit address ${idx + 1}`}
                            style={{
                              ...orgFormStyles.iconEditBtn,
                              color: editingAddressIndex === idx ? '#16a34a' : '#2563eb',
                            }}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveAddress(idx)}
                            title="Remove Address"
                            aria-label={`Remove address ${idx + 1}`}
                            style={orgFormStyles.trashBtn}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Document Attachments Section (Positioned Below Statutory & Addresses) */}
        <div style={orgFormStyles.sectionDiv}>
          <h3 style={orgFormStyles.sectionTitle}>
            Document Attachments (GST Certificate, PAN Card, COI)
          </h3>
          <div style={orgFormStyles.inlineBox}>
            <div style={orgFormStyles.entryBar}>
              <div style={orgFormStyles.fieldCol220}>
                <Select
                  placeholder="Document Type"
                  options={[
                    ...(documentTypeOptions || []),
                    { value: '__ADD_NEW_DOC_TYPE__', label: '➕ Add New Document Type...' }
                  ]}
                  value={draftDocType}
                  onChange={(val) => {
                    const selected = Array.isArray(val) ? val[0] : val;
                    if (selected === '__ADD_NEW_DOC_TYPE__') {
                      setShowAddDocTypeModal(true);
                    } else {
                      setDraftDocType(selected);
                    }
                  }}
                />
              </div>

              {/* Hidden Real File Input Picker */}
              <input
                type="file"
                id="organisation-doc-file-input"
                style={orgFormStyles.hiddenInput}
                onChange={handleFileChange}
                accept=".pdf,.png,.jpg,.jpeg,.docx,.xlsx"
              />

              {/* Custom File Select Trigger Button */}
              <button
                type="button"
                onClick={() => document.getElementById('organisation-doc-file-input')?.click()}
                style={orgFormStyles.fileUploadBtn}
              >
                📁 {draftDocFile ? draftDocFile.name : 'Choose File to Upload...'}
              </button>

              <input
                type="text"
                value={draftDocName}
                onChange={e => setDraftDocName(e.target.value)}
                placeholder="Custom Display Name (Optional)"
                style={orgFormStyles.smallInputFlex180}
              />

              <input
                type="text"
                value={draftDocNumber}
                onChange={e => setDraftDocNumber(e.target.value)}
                placeholder="Document No. / Reference"
                style={orgFormStyles.smallInputCol200}
              />

              <button
                type="button"
                onClick={handleAddDocument}
                style={orgFormStyles.primaryBtnAdd}
              >
                + Attach Document
              </button>
            </div>

            {documentAttachments.length > 0 && (
              <table style={orgFormStyles.table}>
                <thead>
                  <tr style={orgFormStyles.tableHeaderRow}>
                    <th style={orgFormStyles.th}>Type</th>
                    <th style={orgFormStyles.th}>File Name</th>
                    <th style={orgFormStyles.th}>Document No.</th>
                    <th style={orgFormStyles.th}>File Size</th>
                    <th style={orgFormStyles.th}>Uploaded Date</th>
                    <th style={orgFormStyles.thRight}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {documentAttachments.map((doc, idx) => (
                    <tr key={doc.id || idx} style={orgFormStyles.tr}>
                      <td style={orgFormStyles.tdBold}>{doc.docType}</td>
                      <td style={orgFormStyles.td}>{doc.name}</td>
                      <td style={orgFormStyles.td}>{doc.number || '—'}</td>
                      <td style={orgFormStyles.td}>
                        <span style={orgFormStyles.badgeTag}>
                          {doc.fileSize || 'N/A'}
                        </span>
                      </td>
                      <td style={orgFormStyles.td}>{doc.uploadedAt}</td>
                      <td style={orgFormStyles.tdRight}>
                        <button type="button" onClick={() => handleRemoveDocument(idx)} style={orgFormStyles.trashBtn}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Dynamic Multiple Contact Persons Mapping Table */}
        <div style={orgFormStyles.sectionDiv}>
          <LinkedContactsSection
            contacts={linkedContacts}
            onChange={setLinkedContacts}
            disabled={saving}
          />
        </div>

        {/* Bank Information Section */}
        <div style={orgFormStyles.sectionDiv}>
          <BankAccountSectionDesktop
            accounts={bankAccounts}
            onChange={setBankAccounts}
            defaultAccountHolderName={name}
          />
        </div>

        {/* Remarks Section */}
        <div style={orgFormStyles.sectionDiv}>
          <label style={orgFormStyles.labelStyle}>
            Remarks / Notes
          </label>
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

      {/* Inline Modal: Create New Address Type Master */}
      {showAddAddrTypeModal && (
        <div style={orgFormStyles.modalDarkOverlay}>
          <div style={orgFormStyles.modalCard}>
            <h3 style={orgFormStyles.modalCardTitle}>+ Create Address Type Master</h3>
            <label style={orgFormStyles.modalLabel}>Address Type Name</label>
            <input
              type="text"
              value={newAddrTypeName}
              onChange={e => setNewAddrTypeName(e.target.value)}
              placeholder="e.g. Corporate Office / Fulfillment Center"
              style={orgFormStyles.modalInput}
            />
            <div style={orgFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddAddrTypeModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateAddrType} disabled={addingAddrType || !newAddrTypeName.trim()}>
                {addingAddrType ? 'Saving...' : 'Save & Select'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Inline Modal: Create New Document Type Master */}
      {showAddDocTypeModal && (
        <div style={orgFormStyles.modalDarkOverlay}>
          <div style={orgFormStyles.modalCard}>
            <h3 style={orgFormStyles.modalCardTitle}>+ Create Document Type Master</h3>
            <label style={orgFormStyles.modalLabel}>Document Type Name</label>
            <input
              type="text"
              value={newDocTypeName}
              onChange={e => setNewDocTypeName(e.target.value)}
              placeholder="e.g. FSSAI License / MSME Udyam Cert"
              style={orgFormStyles.modalInput}
            />
            <div style={orgFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddDocTypeModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateDocType} disabled={addingDocType || !newDocTypeName.trim()}>
                {addingDocType ? 'Saving...' : 'Save & Select'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Inline Modal: Create New Basic Contact */}
      {showAddContactModal && (
        <div style={orgFormStyles.modalDarkOverlay}>
          <div style={orgFormStyles.modalWideCard}>
            <h3 style={orgFormStyles.modalCardTitle}>+ Create New Basic Contact</h3>
            
            <div style={orgFormStyles.contactModalGrid}>
              <div>
                <label style={orgFormStyles.modalLabel}>Full Name *</label>
                <input
                  type="text"
                  value={newContactName}
                  onChange={e => setNewContactName(e.target.value)}
                  placeholder="Full Name (e.g. Priya Sharma)"
                  style={orgFormStyles.modalFieldInput}
                />
              </div>
              <div>
                <label style={orgFormStyles.modalLabel}>Phone Number</label>
                <input
                  type="tel"
                  value={newContactPhone}
                  onChange={e => setNewContactPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  style={orgFormStyles.modalFieldInput}
                />
              </div>
              <div>
                <label style={orgFormStyles.modalLabel}>Email ID</label>
                <input
                  type="email"
                  value={newContactEmail}
                  onChange={e => setNewContactEmail(e.target.value)}
                  placeholder="priya@domain.com"
                  style={orgFormStyles.modalFieldInput}
                />
              </div>
              <div>
                <label style={orgFormStyles.modalLabel}>Designation</label>
                <input
                  type="text"
                  value={newContactDesignation}
                  onChange={e => setNewContactDesignation(e.target.value)}
                  placeholder="Head of Operations"
                  style={orgFormStyles.modalFieldInput}
                />
              </div>
            </div>

            <div style={orgFormStyles.contactModalFieldWrap}>
              <label style={orgFormStyles.modalLabel}>Department</label>
              <input
                type="text"
                value={newContactDepartment}
                onChange={e => setNewContactDepartment(e.target.value)}
                placeholder="Supply Chain / Operations"
                style={orgFormStyles.modalFieldInput}
              />
            </div>

            <div style={orgFormStyles.modalFooter}>
              <Button variant="secondary" onClick={() => setShowAddContactModal(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleCreateBasicContact} disabled={addingContact || !newContactName.trim()}>
                {addingContact ? 'Creating...' : 'Create & Link Contact'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* Unified Quick Master Creation Modal */}
      {masterCreateConfig?.isOpen && (
        <ContactsQuickMasterModal
          isOpen={masterCreateConfig.isOpen}
          onClose={() => setMasterCreateConfig({ ...masterCreateConfig, isOpen: false })}
          title={`New ${masterCreateConfig.label}`}
          endpoint={
            masterCreateConfig.type.startsWith('/')
              ? masterCreateConfig.type
              : `/contacts/${masterCreateConfig.type}`
          }
          initialName={masterCreateConfig.name || ''}
          masterType={masterCreateConfig.type}
          masterTabUrl={`/#/contacts-masters?tab=${masterCreateConfig.type}`}
          extraPayload={
            masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types'
              ? { owner_entity: 'ORGANISATION' }
              : {}
          }
          onSuccess={async (newItem) => {
            const resolvedName = newItem.name || newItem.id;
            if (masterCreateConfig.type === 'business-categories' && setBusinessCategoryOptions) {
              setBusinessCategoryOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            } else if (masterCreateConfig.type === 'organisation-groups' && setGroupOptions) {
              setGroupOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            } else if (masterCreateConfig.type === 'industries' && setIndustryOptions) {
              setIndustryOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            } else if (masterCreateConfig.type === 'organisation-categories' && setCategoryOptions) {
              setCategoryOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            } else if (masterCreateConfig.type === 'organisation-types' && setTypeOptions) {
              setTypeOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            } else if (masterCreateConfig.type === 'constitution-types' && setConstitutionOptions) {
              setConstitutionOptions(prev => {
                if (prev.some(o => o.value === resolvedName)) return prev;
                return [...prev, { value: resolvedName, label: resolvedName }];
              });
            }
            masterCreateConfig.onSuccess(resolvedName);
            if (onRefreshMasters) {
              await onRefreshMasters();
            }
            setMasterCreateConfig({ ...masterCreateConfig, isOpen: false });
          }}
        />
      )}
    </div>
  );
};
