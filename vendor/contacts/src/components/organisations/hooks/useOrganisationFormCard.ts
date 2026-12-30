import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  useToast,
  useFormDraft,
  useFormDefaults,
  SelectOption,
} from '@geeksman/core-ui';
import { useBusinessProfileAgent } from '../../../hooks/useBusinessProfileAgent';
import { useCustomerContacts } from '../../../hooks/useCustomerContacts';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import {
  CreateOrganisationCardProps,
} from '../cards/CreateOrganisationCard.types';
import { useOrganisationFormCollections } from './useOrganisationFormCollections';
import { useOrganisationFormGst } from './useOrganisationFormGst';

import {
  CONSTITUTION_FALLBACK_OPTIONS,
  CONSTITUTION_OPTIONS,
  ADDRESS_TYPE_FALLBACK_OPTIONS,
  ADDRESS_TYPE_OPTIONS,
  DOCUMENT_TYPE_FALLBACK_OPTIONS,
  DOCUMENT_TYPE_OPTIONS,
  BANK_ACCOUNT_TYPE_OPTIONS,
  buildOrganisationFormPayload,
} from './useOrganisationFormPayload';

export {
  CONSTITUTION_FALLBACK_OPTIONS,
  CONSTITUTION_OPTIONS,
  ADDRESS_TYPE_FALLBACK_OPTIONS,
  ADDRESS_TYPE_OPTIONS,
  DOCUMENT_TYPE_FALLBACK_OPTIONS,
  DOCUMENT_TYPE_OPTIONS,
  BANK_ACCOUNT_TYPE_OPTIONS,
};

export function useOrganisationFormCard(props: CreateOrganisationCardProps) {
  const { onSuccess, onCancel, initialData } = props;
  const { showToast } = useToast();
  const { createBusinessProfile, saveContactPerson, loading: agentLoading } = useBusinessProfileAgent();
  const { fetchCustomerProfile } = useCustomerContacts();
  const { fetchPicklist } = usePicklistMaster();

  // Dynamic Masters from Backend API
  const [constitutions, setConstitutions] = useState<any[]>([]);
  const [constitutionOptions, setConstitutionOptions] = useState<SelectOption[]>(CONSTITUTION_FALLBACK_OPTIONS);
  const [addressTypeOptions, setAddressTypeOptions] = useState<SelectOption[]>(ADDRESS_TYPE_FALLBACK_OPTIONS);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<SelectOption[]>(DOCUMENT_TYPE_FALLBACK_OPTIONS);

  // Tenant-configured Form Defaults (Cached in IndexedDB with server sync)
  const { defaults: formDefaults, loaded: defaultsLoaded } = useFormDefaults('contacts_organisation_form');

  // Core Organisation Identity
  const [name, setName] = useState(initialData?.name || '');
  const [tradeName, setTradeName] = useState(initialData?.trade_name || initialData?.tradeName || '');
  const [code, setCode] = useState(initialData?.code || '');
  const [autoGenerateCode, setAutoGenerateCode] = useState(!initialData?.code);
  const [logo, setLogo] = useState(initialData?.logo_url || initialData?.logo || '');
  const [constitution, setConstitution] = useState(initialData?.constitution || 'Private Limited Company');
  const [status, setStatus] = useState(initialData?.status || 'Active');
  const [remarks, setRemarks] = useState(initialData?.remarks || '');

  // Fetch Master Picklists
  useEffect(() => {
    let active = true;
    const loadMasters = async () => {
      try {
        const [consts, addrTyps, docTyps] = await Promise.all([
          fetchPicklist('constitution-types').catch(() => []),
          fetchPicklist('address-types').catch(() => []),
          fetchPicklist('document-types').catch(() => []),
        ]);
        if (!active) return;
        if (Array.isArray(consts) && consts.length > 0) {
          setConstitutions(consts);
          setConstitutionOptions([
            { value: '', label: 'Select Constitution' },
            ...consts.map((c: any) => ({
              value: c.name || c.title || c.id,
              label: c.name || c.title || c.id,
            })),
          ]);
        }
        if (Array.isArray(addrTyps) && addrTyps.length > 0) {
          setAddressTypeOptions(
            addrTyps.map((a: any) => ({
              value: (a.code || a.name || a.title || a.type || '').toUpperCase(),
              label: a.name || a.title || a.type || a.code,
            }))
          );
        }
        if (Array.isArray(docTyps) && docTyps.length > 0) {
          setDocumentTypeOptions(
            docTyps.map((d: any) => ({
              value: d.name || d.title || d.type,
              label: d.name || d.title || d.type,
            }))
          );
        }
      } catch (err) {
        console.error('Failed to load organisation form masters:', err);
      }
    };
    loadMasters();
    return () => {
      active = false;
    };
  }, [fetchPicklist]);

  // Hydrate Tenant-configured Form Defaults
  useEffect(() => {
    if (defaultsLoaded && formDefaults) {
      if (formDefaults.constitution_type_id && constitutions.length > 0) {
        const matched = constitutions.find(
          (c: any) => c.id === formDefaults.constitution_type_id || c.name === formDefaults.constitution_type_id
        );
        if (matched && (!constitution || constitution === 'Private Limited Company')) {
          setConstitution(matched.name);
        }
      }
      if (formDefaults.default_place_of_supply && !placeOfSupply) {
        setPlaceOfSupply(formDefaults.default_place_of_supply);
      }
      if (formDefaults.default_address_type && !initialData) {
        setDraftAddrType(formDefaults.default_address_type);
      }
      if (formDefaults.auto_generate_code !== undefined && !initialData?.code) {
        setAutoGenerateCode(Boolean(formDefaults.auto_generate_code));
      }
      if (formDefaults.status && !initialData?.status) {
        setStatus(formDefaults.status);
      }
    }
  }, [defaultsLoaded, formDefaults, constitutions, initialData]);

  // Primary Communication
  const [phone, setPhone] = useState(initialData?.phone || '');
  const [email, setEmail] = useState(initialData?.email || '');

  const {
    addresses, setAddresses,
    draftAddrType, setDraftAddrType,
    draftAddrLine, setDraftAddrLine,
    draftAddrLine2, setDraftAddrLine2,
    draftAddrCity, setDraftAddrCity,
    draftAddrDistrict, setDraftAddrDistrict,
    draftAddrState, setDraftAddrState,
    draftAddrPin, handlePincodeChange,
    loadingPostal,
    editingAddressIndex,
    handleSaveAddress,
    handleEditAddress,
    handleCancelAddressEdit,
    handleRemoveAddress,
    documents, setDocuments,
    draftDocType, setDraftDocType,
    draftDocName, setDraftDocName,
    draftDocNumber, setDraftDocNumber,
    draftDocFile,
    uploadingDoc,
    handleFileChange,
    handleAddDocument,
    handleRemoveDocument,
    contacts, setContacts,
    draftContactName, setDraftContactName,
    draftContactDesignation, setDraftContactDesignation,
    draftContactDepartment, setDraftContactDepartment,
    draftContactPhone, setDraftContactPhone,
    draftContactEmail, setDraftContactEmail,
    draftContactIsPrimary, setDraftContactIsPrimary,
    handleAddContact,
    handleRemoveContact,
    handleSetPrimaryContact,
    bankAccounts, setBankAccounts,
    draftBankName, setDraftBankName,
    draftAccountNumber, setDraftAccountNumber,
    draftIfscCode, setDraftIfscCode,
    draftAccountHolder, setDraftAccountHolder,
    draftAccountType, setDraftAccountType,
    draftBankIsPrimary, setDraftBankIsPrimary,
    handleAddBank,
    handleRemoveBank,
    handleSetPrimaryBank,
  } = useOrganisationFormCollections({
    initialData,
    name,
    phone,
    email,
    setPhone,
    setEmail,
    showToast,
    fetchCustomerProfile,
  });

  const {
    gstin, setGstin,
    pan, setPan,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,
    captchaBase64,
    captchaInput, setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    onboardingStage, setOnboardingStage,
    loadCaptcha,
    handleGstinChange,
    selectTaxType,
    submitGstin,
    submitPan,
    restartOnboarding,
    handleVerifyGstWithCaptcha,
  } = useOrganisationFormGst({
    initialData,
    constitutionOptions,
    fallbackConstitutionOptions: CONSTITUTION_FALLBACK_OPTIONS,
    setName,
    setTradeName,
    setConstitution,
    setAddresses,
    showToast,
  });

  // Draft Auto-Save Integration
  const draftData = useMemo(() => ({
    name,
    tradeName,
    code,
    autoGenerateCode,
    logo,
    constitution,
    status,
    remarks,
    phone,
    email,
    gstin,
    pan,
    regType,
    placeOfSupply,
    addresses,
    documents,
    contacts,
    bankAccounts,
  }), [
    name,
    tradeName,
    code,
    autoGenerateCode,
    logo,
    constitution,
    status,
    remarks,
    phone,
    email,
    gstin,
    pan,
    regType,
    placeOfSupply,
    addresses,
    documents,
    contacts,
    bankAccounts,
  ]);

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'customer_org_form_card_draft',
    formData: draftData,
    isEdit: false,
    onRestore: (saved: any) => {
      if (saved.name) setName(saved.name);
      if (saved.tradeName) setTradeName(saved.tradeName);
      if (saved.code) setCode(saved.code);
      if (saved.autoGenerateCode !== undefined) setAutoGenerateCode(saved.autoGenerateCode);
      if (saved.logo) setLogo(saved.logo);
      if (saved.constitution) setConstitution(saved.constitution);
      if (saved.status) setStatus(saved.status);
      if (saved.remarks) setRemarks(saved.remarks);
      if (saved.phone) setPhone(saved.phone);
      if (saved.email) setEmail(saved.email);
      if (saved.gstin) setGstin(saved.gstin);
      if (saved.pan) setPan(saved.pan);
      if (saved.regType) setRegType(saved.regType);
      if (saved.placeOfSupply) setPlaceOfSupply(saved.placeOfSupply);
      if (Array.isArray(saved.addresses)) setAddresses(saved.addresses);
      if (Array.isArray(saved.documents)) setDocuments(saved.documents);
      if (Array.isArray(saved.contacts)) setContacts(saved.contacts);
      if (Array.isArray(saved.bankAccounts)) setBankAccounts(saved.bankAccounts);
      setOnboardingStage('prefilled-card');
      showToast('Draft restored from IndexedDB', 'info');
    },
  });

  // Submission State
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Organisation legal name is required', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const { payload, effectiveContacts, validationError } = await buildOrganisationFormPayload({
        name, tradeName, code, autoGenerateCode, constitution, logo, phone, email, remarks,
        gstin, pan, regType, addresses, documents, contacts, bankAccounts,
        draftAddrType, draftAddrLine, draftAddrLine2, draftAddrCity, draftAddrDistrict, draftAddrState, draftAddrPin,
        draftContactName, draftContactPhone, draftContactEmail, draftContactDesignation, draftContactDepartment, draftContactIsPrimary,
        draftBankName, draftAccountNumber, draftIfscCode, draftAccountHolder, draftAccountType, draftBankIsPrimary,
        draftDocFile, draftDocName, draftDocType, draftDocNumber,
      });
      if (validationError || !payload) {
        showToast(validationError || 'Validation failed', 'warning');
        setSubmitting(false);
        return;
      }

      const created = await createBusinessProfile(payload as any);
      if (!created || !created.id) {
        throw new Error('Failed to create organisation profile');
      }

      // Link any secondary contacts via saveContactPerson
      if (effectiveContacts.length > 1) {
        for (let i = 1; i < effectiveContacts.length; i++) {
          const c = effectiveContacts[i];
          try {
            await saveContactPerson(created.id, {
              first_name: c.name,
              phone_number: c.phone,
              phone: c.phone,
              email: c.email,
              designation: c.designation,
              department: c.department,
              is_primary: false,
              is_poc: false,
            } as any);
          } catch (_) {
            // silent fallback
          }
        }
      }

      await handleClearDraft();
      showToast('Organisation created successfully!', 'success');
      onSuccess(created.id);
    } catch (err: any) {
      showToast(err.message || 'Failed to create organisation', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [
    name, tradeName, code, autoGenerateCode, constitution, logo, phone, email, remarks,
    gstin, pan, regType, addresses, documents, contacts, bankAccounts,
    draftAddrLine, draftAddrLine2, draftAddrCity, draftAddrDistrict, draftAddrState, draftAddrPin, draftAddrType,
    draftContactName, draftContactPhone, draftContactEmail, draftContactDesignation, draftContactDepartment, draftContactIsPrimary,
    draftBankName, draftAccountNumber, draftIfscCode, draftAccountHolder, draftAccountType, draftBankIsPrimary,
    draftDocFile, draftDocName, draftDocType, draftDocNumber,
    createBusinessProfile, saveContactPerson, handleClearDraft, onSuccess, showToast,
  ]);

  return {
    name, setName,
    tradeName, setTradeName,
    code, setCode,
    autoGenerateCode, setAutoGenerateCode,
    logo, setLogo,
    constitution, setConstitution,
    status, setStatus,
    remarks, setRemarks,
    phone, setPhone,
    email, setEmail,
    gstin, handleGstinChange,
    pan, setPan,
    regType, setRegType,
    placeOfSupply, setPlaceOfSupply,

    // Dynamic Master Options
    constitutionOptions,
    addressTypeOptions,
    documentTypeOptions,

    // In-Card Captcha
    captchaBase64,
    captchaInput, setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    handleVerifyGstWithCaptcha,

    // Multiple Addresses
    addresses,
    draftAddrType, setDraftAddrType,
    draftAddrLine, setDraftAddrLine,
    draftAddrLine2, setDraftAddrLine2,
    draftAddrCity, setDraftAddrCity,
    draftAddrDistrict, setDraftAddrDistrict,
    draftAddrState, setDraftAddrState,
    draftAddrPin, handlePincodeChange,
    loadingPostal,
    editingAddressIndex,
    handleSaveAddress,
    handleEditAddress,
    handleCancelAddressEdit,
    handleRemoveAddress,

    // Documents
    documents,
    draftDocType, setDraftDocType,
    draftDocName, setDraftDocName,
    draftDocNumber, setDraftDocNumber,
    draftDocFile,
    uploadingDoc,
    handleFileChange,
    handleAddDocument,
    handleRemoveDocument,

    // Contacts
    contacts,
    draftContactName, setDraftContactName,
    draftContactDesignation, setDraftContactDesignation,
    draftContactDepartment, setDraftContactDepartment,
    draftContactPhone, setDraftContactPhone,
    draftContactEmail, setDraftContactEmail,
    draftContactIsPrimary, setDraftContactIsPrimary,
    handleAddContact,
    handleRemoveContact,
    handleSetPrimaryContact,

    // Bank Accounts
    bankAccounts,
    draftBankName, setDraftBankName,
    draftAccountNumber, setDraftAccountNumber,
    draftIfscCode, setDraftIfscCode,
    draftAccountHolder, setDraftAccountHolder,
    draftAccountType, setDraftAccountType,
    draftBankIsPrimary, setDraftBankIsPrimary,
    handleAddBank,
    handleRemoveBank,
    handleSetPrimaryBank,

    // Draft State
    hasDraft,
    draftTime,
    handleRestoreDraft,
    handleDismissDraft,

    // Conversational Chat Onboarding
    onboardingStage,
    setOnboardingStage,
    selectTaxType,
    submitGstin,
    submitPan,
    restartOnboarding,

    // Submission
    submitting: submitting || agentLoading,
    handleSubmit,
    onCancel,
  };
}

export type UseOrganisationFormCardReturn = ReturnType<typeof useOrganisationFormCard>;
