import { useState, useEffect, useCallback } from 'react';
import {
  useToast,
  INDIAN_STATES_GST_OPTIONS,
  useFormDraft,
  useFormDefaults,
  updateTabTitle,
} from '@geeksman/core-ui';
import { BankAccountItem } from '../../common/BankAccount.types';
import { LinkedContactItem } from '../OrganisationFormPage.desktop';
import { organisationService } from '../services/organisationService';
import { buildOrganisationFormPayload } from './organisationFormPayload';
import { useOrganisationFormStatutory } from './useOrganisationFormStatutory';
import { useOrganisationFormMasters } from './useOrganisationFormMasters';
import type {
  OrganisationAddressItem,
  OrganisationDocItem,
  OrganisationFormState,
  UseOrganisationFormOptions,
} from './organisationForm.types';

export type {
  OrganisationAddressItem,
  OrganisationDocItem,
  OrganisationFormState,
  UseOrganisationFormOptions,
};

export function useOrganisationForm(options: UseOrganisationFormOptions = {}) {
  const {
    id,
    initialData,
    fixedType,
    parentFilterMode = fixedType === 'BRANCH' ? 'branches_only' : 'exclude_branches',
    formKey = 'contacts:organisation:form',
    isEdit = !!id,
  } = options;

  const { showToast } = useToast();
  useFormDefaults('contacts_organisation_form');
  useFormDefaults('contacts_constitution_rules');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [code, setCode] = useState(initialData?.code || '');
  const [autoGenerateCode, setAutoGenerateCode] = useState(initialData?.autoGenerateCode ?? !isEdit);
  const [name, setName] = useState(initialData?.name || '');
  const [logo, setLogo] = useState(initialData?.logo || '');
  const [constitutionType, setConstitutionType] = useState(initialData?.constitutionType || 'Private Limited');
  const [organisationGroup, setOrganisationGroup] = useState(initialData?.organisationGroup || '');
  const [parentCompany, setParentCompany] = useState(initialData?.parentCompany || 'Primary');
  const [industry, setIndustry] = useState(initialData?.industry || '');
  const [organisationCategories, setOrganisationCategories] = useState<string[]>(initialData?.organisationCategories || []);
  const [organisationType, setOrganisationType] = useState(fixedType || initialData?.organisationType || '');
  const [businessCategory, setBusinessCategory] = useState(initialData?.businessCategory || '');
  const [selectedBusinessCategories, setSelectedBusinessCategories] = useState<string[]>(initialData?.businessCategories || []);
  const [renewAmount, setRenewAmount] = useState(initialData?.renewAmount || '');
  const [status, setStatus] = useState(initialData?.status || 'Active');
  const [remarks, setRemarks] = useState(initialData?.remarks || '');
  const [mailingName, setMailingName] = useState(initialData?.mailingName || '');
  const [isMailingNameUserEdited, setIsMailingNameUserEdited] = useState(initialData?.isMailingNameUserEdited || false);

  const [contactPerson, setContactPerson] = useState(initialData?.contactPerson || '');
  const [contactPersonDesignation, setContactPersonDesignation] = useState(initialData?.contactPersonDesignation || '');
  const [mobileNo, setMobileNo] = useState(initialData?.mobileNo || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [address, setAddress] = useState(initialData?.address || '');

  const [gstin, setGstin] = useState(initialData?.gstin || '');
  const [regType, setRegType] = useState(initialData?.regType || 'Unregistered');
  const [pan, setPan] = useState(initialData?.pan || '');
  const [isPanUserEdited, setIsPanUserEdited] = useState(initialData?.isPanUserEdited || false);
  const [placeOfSupply, setPlaceOfSupply] = useState(initialData?.placeOfSupply || '');

  const [additionalAddresses, setAdditionalAddresses] = useState<OrganisationAddressItem[]>(initialData?.additionalAddresses || []);
  const [documentAttachments, setDocumentAttachments] = useState<OrganisationDocItem[]>(initialData?.documentAttachments || []);
  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>(initialData?.bankAccounts || []);
  const [linkedContacts, setLinkedContacts] = useState<LinkedContactItem[]>(initialData?.linkedContacts || []);

  const stateOptions = INDIAN_STATES_GST_OPTIONS;

  const masters = useOrganisationFormMasters({ id, code, fixedType, parentFilterMode });
  const gst = useOrganisationFormStatutory({
    gstin,
    setGstin,
    setRegType,
    isPanUserEdited,
    setPan,
    setPlaceOfSupply,
    setConstitutionType,
    setName,
    mailingName,
    isMailingNameUserEdited,
    setMailingName,
    setAddress,
    setAdditionalAddresses,
  });

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isMailingNameUserEdited || !mailingName.trim() || mailingName === name) {
      setMailingName(val);
    }
  };

  const handleMailingNameChange = (val: string) => {
    setMailingName(val);
    setIsMailingNameUserEdited(true);
  };

  const handlePanChange = (val: string) => {
    setPan(val.toUpperCase());
    setIsPanUserEdited(true);
  };

  const formData: OrganisationFormState = {
    code,
    autoGenerateCode,
    name,
    logo,
    constitutionType,
    organisationGroup,
    parentCompany,
    industry,
    organisationCategories,
    organisationType: fixedType || organisationType,
    businessCategory,
    businessCategories: selectedBusinessCategories,
    renewAmount,
    status,
    remarks,
    mailingName,
    isMailingNameUserEdited,
    contactPerson,
    contactPersonDesignation,
    mobileNo,
    email,
    address,
    gstin,
    regType,
    pan,
    isPanUserEdited,
    placeOfSupply,
    additionalAddresses,
    documentAttachments,
    bankAccounts,
    linkedContacts,
  };

  const { hasDraft, draftRestored, draftTime, handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab } = useFormDraft({
    formKey,
    formData,
    isEdit,
    onRestore: (draft: any) => {
      if (draft.code !== undefined) setCode(draft.code);
      if (draft.autoGenerateCode !== undefined) setAutoGenerateCode(draft.autoGenerateCode);
      if (draft.name !== undefined) setName(draft.name);
      if (draft.logo !== undefined) setLogo(draft.logo);
      if (draft.constitutionType !== undefined) setConstitutionType(draft.constitutionType);
      if (draft.organisationGroup !== undefined) setOrganisationGroup(draft.organisationGroup);
      if (draft.parentCompany !== undefined) setParentCompany(draft.parentCompany);
      if (draft.industry !== undefined) setIndustry(draft.industry);
      if (draft.organisationCategories !== undefined) {
        setOrganisationCategories(Array.isArray(draft.organisationCategories) ? draft.organisationCategories : [draft.organisationCategories]);
      }
      if (!fixedType && draft.organisationType !== undefined) setOrganisationType(draft.organisationType);
      if (draft.businessCategories !== undefined) {
        setSelectedBusinessCategories(Array.isArray(draft.businessCategories) ? draft.businessCategories : [draft.businessCategories]);
        setBusinessCategory(Array.isArray(draft.businessCategories) && draft.businessCategories.length > 0 ? draft.businessCategories[0] : '');
      } else if (draft.businessCategory !== undefined) {
        setBusinessCategory(draft.businessCategory);
        setSelectedBusinessCategories(draft.businessCategory ? [draft.businessCategory] : []);
      }
      if (draft.renewAmount !== undefined) setRenewAmount(draft.renewAmount);
      if (draft.status !== undefined) setStatus(draft.status);
      if (draft.remarks !== undefined) setRemarks(draft.remarks);
      if (draft.mailingName !== undefined) setMailingName(draft.mailingName);
      if (draft.isMailingNameUserEdited !== undefined) setIsMailingNameUserEdited(draft.isMailingNameUserEdited);
      if (draft.contactPerson !== undefined) setContactPerson(draft.contactPerson);
      if (draft.contactPersonDesignation !== undefined) setContactPersonDesignation(draft.contactPersonDesignation);
      if (draft.mobileNo !== undefined) setMobileNo(draft.mobileNo);
      if (draft.email !== undefined) setEmail(draft.email);
      if (draft.address !== undefined) setAddress(draft.address);
      if (draft.gstin !== undefined) setGstin(draft.gstin);
      if (draft.regType !== undefined) setRegType(draft.regType);
      if (draft.pan !== undefined) setPan(draft.pan);
      if (draft.isPanUserEdited !== undefined) setIsPanUserEdited(draft.isPanUserEdited);
      if (draft.placeOfSupply !== undefined) setPlaceOfSupply(draft.placeOfSupply);
      if (draft.additionalAddresses !== undefined) setAdditionalAddresses(draft.additionalAddresses);
      if (draft.documentAttachments !== undefined) setDocumentAttachments(draft.documentAttachments);
      if (draft.bankAccounts !== undefined) setBankAccounts(draft.bankAccounts);
      if (draft.linkedContacts !== undefined) setLinkedContacts(draft.linkedContacts);
    },
  });

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    const loadOrg = async () => {
      setLoading(true);
      try {
        const [orgRes] = await Promise.all([
          organisationService.getOrganisationById(id).then((data: any) => ({ data: { data } })),
          organisationService.getOrganisationAddresses(id).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
          organisationService.getOrganisationContacts(id).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        ]);
        if (isCancelled) return;
        const org = orgRes.data?.data || orgRes.data;
        if (org) {
          if (org.code) setCode(org.code);
          if (org.name) {
            setName(org.name);
            updateTabTitle(org.name);
          }
          if (org.logo || org.logo_url) setLogo(org.logo || org.logo_url);
          if (org.constitution_type || org.constitution_type_name) setConstitutionType(org.constitution_type || org.constitution_type_name);
          if (org.organisation_group || org.organisation_group_name) setOrganisationGroup(org.organisation_group || org.organisation_group_name);
          const parentName = org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || '';
          setParentCompany(parentName || 'Primary');
          if (org.industry || org.industry_name) setIndustry(org.industry || org.industry_name);
          if (org.organisation_categories) {
            setOrganisationCategories(Array.isArray(org.organisation_categories) ? org.organisation_categories : [org.organisation_categories]);
          }
          if (!fixedType && (org.organisation_type || org.organisation_type_name)) {
            setOrganisationType(org.organisation_type || org.organisation_type_name);
          }
          if (org.business_categories && Array.isArray(org.business_categories)) {
            setSelectedBusinessCategories(org.business_categories);
            setBusinessCategory(org.business_categories[0] || '');
          } else if (org.business_category) {
            setBusinessCategory(org.business_category);
            setSelectedBusinessCategories([org.business_category]);
          }
          if (org.renew_amount !== undefined) setRenewAmount(String(org.renew_amount));
          if (org.status) setStatus(org.status);
          if (org.remarks || org.remark) setRemarks(org.remarks || org.remark);
          if (org.mailing_name) setMailingName(org.mailing_name);
          if (org.contact_person || org.primary_contact_name) setContactPerson(org.contact_person || org.primary_contact_name);
          if (org.contact_person_designation || org.primary_contact_designation) {
            setContactPersonDesignation(org.contact_person_designation || org.primary_contact_designation);
          }
          if (org.mobile_no || org.primary_contact_phone) setMobileNo(org.mobile_no || org.primary_contact_phone);
          if (org.email || org.primary_contact_email) setEmail(org.email || org.primary_contact_email);
          const primaryAddr = org.billing_address || (Array.isArray(org.addresses) ? org.addresses.find((a: any) => a.type === 'BILLING') : null);
          if (primaryAddr?.address_line1 || org.address) setAddress(primaryAddr?.address_line1 || org.address);
          if (org.place_of_supply || primaryAddr?.state) setPlaceOfSupply(org.place_of_supply || primaryAddr?.state);
          const gstVal = org.gstin || org.tax_number?.String || org.tax_number || '';
          if (gstVal) setGstin(gstVal);
          const panVal = org.pan || org.registration_number?.String || org.registration_number || '';
          if (panVal) setPan(panVal);
          if (org.reg_type || org.registration_type) setRegType(org.reg_type || org.registration_type);
        }
      } catch {
        // Error handled gracefully without noisy console logs
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    loadOrg();
    return () => {
      isCancelled = true;
    };
  }, [id, fixedType]);

  const buildPayload = useCallback(
    () =>
      buildOrganisationFormPayload({
        name, logo, mailingName, autoGenerateCode, code, mobileNo, email,
        constitutionType, constitutions: masters.constitutions, organisationGroup, groups: masters.groups,
        parentCompany, organisationsList: masters.organisationsList, industry, industries: masters.industries,
        organisationCategories, categories: masters.categories, fixedType, organisationType, types: masters.types,
        selectedBusinessCategories, businessCategories: masters.businessCategories, businessCategory,
        renewAmount, status, remarks, contactPerson, contactPersonDesignation, gstin, pan, regType,
        bankAccounts, address, placeOfSupply, linkedContacts, additionalAddresses, documentAttachments,
      }),
    [
      name, logo, mailingName, autoGenerateCode, code, mobileNo, email,
      constitutionType, masters.constitutions, organisationGroup, masters.groups,
      parentCompany, masters.organisationsList, industry, masters.industries,
      organisationCategories, masters.categories, fixedType, organisationType, masters.types,
      selectedBusinessCategories, masters.businessCategories, businessCategory, renewAmount,
      status, remarks, contactPerson, contactPersonDesignation, gstin, pan, regType,
      bankAccounts, address, placeOfSupply, linkedContacts, additionalAddresses, documentAttachments,
    ]
  );

  const resetFormState = useCallback(
    (showToastFeedback = true) => {
      setCode('');
      setAutoGenerateCode(!isEdit);
      setName('');
      setLogo('');
      setConstitutionType('Private Limited');
      setOrganisationGroup('');
      setParentCompany('Primary');
      setIndustry('');
      setOrganisationCategories([]);
      if (!fixedType) setOrganisationType('');
      setBusinessCategory('');
      setSelectedBusinessCategories([]);
      setRenewAmount('');
      setStatus('Active');
      setRemarks('');
      setMailingName('');
      setIsMailingNameUserEdited(false);
      setContactPerson('');
      setContactPersonDesignation('');
      setMobileNo('');
      setEmail('');
      setAddress('');
      setGstin('');
      setRegType('Unregistered');
      setPan('');
      setIsPanUserEdited(false);
      setPlaceOfSupply('');
      setAdditionalAddresses([]);
      setDocumentAttachments([]);
      setBankAccounts([]);
      setLinkedContacts([]);
      gst.setGstVerifiedDetails(null);
      clearSavedDraft();
      if (showToastFeedback) {
        showToast('Form cleared', 'info');
      }
    },
    [clearSavedDraft, fixedType, gst, isEdit, showToast]
  );

  return {
    code, setCode,
    autoGenerateCode, setAutoGenerateCode,
    name, setName, handleNameChange,
    logo, setLogo,
    constitutionType, setConstitutionType,
    organisationGroup, setOrganisationGroup,
    parentCompany, setParentCompany,
    industry, setIndustry,
    organisationCategories, setOrganisationCategories,
    organisationType: fixedType || organisationType, setOrganisationType,
    businessCategory, setBusinessCategory,
    selectedBusinessCategories, setSelectedBusinessCategories,
    renewAmount, setRenewAmount,
    status, setStatus,
    remarks, setRemarks,
    mailingName, setMailingName, handleMailingNameChange,
    contactPerson, setContactPerson,
    contactPersonDesignation, setContactPersonDesignation,
    mobileNo, setMobileNo,
    email, setEmail,
    address, setAddress,
    gstin, setGstin, handleGstinChange: gst.handleGstinChange,
    regType, setRegType,
    pan, setPan, handlePanChange,
    placeOfSupply, setPlaceOfSupply,
    additionalAddresses, setAdditionalAddresses,
    documentAttachments, setDocumentAttachments,
    bankAccounts, setBankAccounts,
    linkedContacts, setLinkedContacts,
    fetchingGstDetails: gst.fetchingGstDetails,
    gstVerifiedDetails: gst.gstVerifiedDetails,
    captchaBase64: gst.captchaBase64,
    captchaInput: gst.captchaInput,
    setCaptchaInput: gst.setCaptchaInput,
    loadingCaptcha: gst.loadingCaptcha,
    submittingGstDetails: gst.submittingGstDetails,
    gstErrorMsg: gst.gstErrorMsg,
    loadCaptcha: gst.loadCaptcha,
    handleVerifyGstWithCaptcha: gst.handleVerifyGstWithCaptcha,
    ...masters,
    stateOptions,
    loading, setLoading,
    saving, setSaving,
    formData,
    hasDraft, draftRestored, draftTime,
    handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab,
    buildPayload,
    resetFormState,
  };
}
