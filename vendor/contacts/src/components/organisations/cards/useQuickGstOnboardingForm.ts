import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  useToast,
  useFormDraft,
  INDIAN_STATES_GST_OPTIONS,
  useFormDefaults,
} from '@geeksman/core-ui';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { useCustomerBusinessApi } from '../../../hooks/useCustomerBusinessApi';
import { QuickGstOnboardingCardProps } from './types';
import { useCaptchaImageUrl } from '../../../utils/captchaUrl';
import { AdditionalAddressItem, LinkedContactItem, OrganisationDocItem } from '../common';
import { BankAccountItem } from '../../common/BankAccountSection';
import {
  checkSharedStatutory,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
  SharedStatutoryMatch,
} from '../services/gstService';
import { extractApiErrorMessage } from '../../../utils/apiError';
import {
  CONSTITUTION_OPTIONS,
  OnboardingStep,
  SelectOption,
  TaxOnboardingType,
  buildBusinessProfilePayload,
  mapPicklistItems,
  normalizeCreateBusinessProfilePayload,
  parseGstDetailsForForm,
  parseInitialAdditionalAddresses,
  parseInitialBankAccounts,
  parseInitialDocuments,
  parseInitialLinkedContacts,
  resolveInitialPrimaryAddress,
  resolveInitialPrimaryContact,
} from './quickGstOnboarding.helpers';

export type { TaxOnboardingType, OnboardingStep } from './quickGstOnboarding.helpers';
export { CONSTITUTION_OPTIONS } from './quickGstOnboarding.helpers';

export function useQuickGstOnboardingForm({
  initialData,
  isEdit = false,
  profileApi,
  onProfileCreated,
  onSuccess,
  onDismiss,
}: QuickGstOnboardingCardProps) {
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const { showToast } = useToast();
  const { fetchPicklist } = usePicklistMaster();
  const { fetchCustomerEligibleParents, searchCustomerByExactPhone } = useCustomerBusinessApi();
  const isCustomerScope = profileApi?.scope === 'customer';
  const { defaults: formDefaults, loaded: defaultsLoaded } = useFormDefaults('contacts_organisation_form');

  const resolveInitialTaxType = (): TaxOnboardingType => {
    if (initialData?.gstin || initialData?.tax_number) return 'gst';
    if (initialData?.pan || initialData?.registration_number) return 'pan';
    return isEdit ? 'manual' : 'gst';
  };

  const [taxType, setTaxType] = useState<TaxOnboardingType>(resolveInitialTaxType);
  const [step, setStep] = useState<OnboardingStep>(isEdit ? 'form' : 'select-tax-type');

  const [groupOptions, setGroupOptions] = useState<SelectOption[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<SelectOption[]>([]);
  const [constitutionOptions, setConstitutionOptions] = useState<SelectOption[]>(CONSTITUTION_OPTIONS);
  const [parentCompanyOptions, setParentCompanyOptions] = useState<SelectOption[]>([
    { value: 'Primary', label: 'Primary (Self / Independent Entity)' },
  ]);
  const [parentOrganisationsList, setParentOrganisationsList] = useState<Array<{ id: string; name: string }>>([]);
  const [industryOptions, setIndustryOptions] = useState<SelectOption[]>([]);
  const [organisationCategoryOptions, setOrganisationCategoryOptions] = useState<SelectOption[]>([]);
  const [typeOptions, setTypeOptions] = useState<SelectOption[]>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<SelectOption[]>([]);

  const initPrimaryAddr = useMemo(() => resolveInitialPrimaryAddress(initialData), [initialData]);
  const initPrimaryContact = useMemo(() => resolveInitialPrimaryContact(initialData), [initialData]);

  const [name, setName] = useState(initialData?.name || '');
  const [tradeName, setTradeName] = useState(initialData?.trade_name || initialData?.tradeName || '');
  const [tradeNameOptions, setTradeNameOptions] = useState<string[]>([]);
  const [sharedStatutoryMatches, setSharedStatutoryMatches] = useState<SharedStatutoryMatch[]>([]);
  const [showSharedConfirmModal, setShowSharedConfirmModal] = useState(false);
  const [sharedConflictMessage, setSharedConflictMessage] = useState('');
  const [logo, setLogo] = useState(initialData?.logo_url || initialData?.logo || '');
  const [code, setCode] = useState(initialData?.code || '');
  const [autoGenerateCode, setAutoGenerateCode] = useState(!initialData?.code);
  const [constitution, setConstitution] = useState(
    initialData?.constitution || initialData?.constitution_type || 'Private Limited Company'
  );
  const [organisationGroupId, setOrganisationGroupId] = useState(initialData?.organisation_group_id || '');
  const [businessCategoryId, setBusinessCategoryId] = useState(initialData?.business_category_id || '');
  const [businessCategories, setBusinessCategories] = useState<string[]>(initialData?.business_categories || []);
  const [parentCompany, setParentCompany] = useState(
    isCustomerScope
      ? initialData?.parent_organisation_id || 'Primary'
      : initialData?.parent_company || initialData?.parent_organisation_name || 'Primary'
  );
  const [industry, setIndustry] = useState(initialData?.industry || '');
  const [organisationCategories, setOrganisationCategories] = useState<string[]>(
    initialData?.organisation_categories || []
  );
  const [orgType, setOrgType] = useState(initialData?.organisation_type || '');
  const [status, setStatus] = useState(initialData?.status || 'Active');

  const [gstin, setGstin] = useState(initialData?.gstin || initialData?.tax_number || '');
  const [pan, setPan] = useState(initialData?.pan || initialData?.registration_number || '');
  const [placeOfSupply, setPlaceOfSupply] = useState(initialData?.place_of_supply || '');

  const [addressLine1, setAddressLine1] = useState(initPrimaryAddr?.address_line1 || initPrimaryAddr?.line1 || '');
  const [addressLine2, setAddressLine2] = useState(initPrimaryAddr?.address_line2 || initPrimaryAddr?.line2 || '');
  const [city, setCity] = useState(initPrimaryAddr?.city || '');
  const [district, setDistrict] = useState(initPrimaryAddr?.district || '');
  const [state, setState] = useState(initPrimaryAddr?.state || '');
  const [pincode, setPincode] = useState(
    initPrimaryAddr?.postal_code || initPrimaryAddr?.pincode || initPrimaryAddr?.pinCode || ''
  );

  const [additionalAddresses, setAdditionalAddresses] = useState<AdditionalAddressItem[]>(() =>
    parseInitialAdditionalAddresses(initialData, initPrimaryAddr)
  );
  const [contactName, setContactName] = useState(
    initPrimaryContact?.name || initPrimaryContact?.first_name || initialData?.primary_contact_name || ''
  );
  const [contactPhone, setContactPhone] = useState(
    initPrimaryContact?.mobile ||
      initPrimaryContact?.phone ||
      initPrimaryContact?.phone_number ||
      initialData?.primary_contact_phone ||
      ''
  );
  const [contactEmail, setContactEmail] = useState(
    initPrimaryContact?.email || initialData?.primary_contact_email || ''
  );
  const [linkedContacts, setLinkedContacts] = useState<LinkedContactItem[]>(() =>
    parseInitialLinkedContacts(initialData, initPrimaryContact)
  );
  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>(() => parseInitialBankAccounts(initialData));
  const [documentAttachments, setDocumentAttachments] = useState<OrganisationDocItem[]>(() =>
    parseInitialDocuments(initialData)
  );

  const [captchaBase64, setCaptchaBase64] = useState('');
  const [captchaInput, setCaptchaInput] = useState('');
  const [gstCookies, setGstCookies] = useState('');
  const [loadingCaptcha, setLoadingCaptcha] = useState(false);
  const [verifyingGst, setVerifyingGst] = useState(false);
  const [gstVerified, setGstVerified] = useState(false);
  const [gstError, setGstError] = useState('');

  useEffect(() => {
    let mounted = true;
    const load = (key: string, setter: (opts: SelectOption[]) => void, preferName = false, keepFallback = false) => {
      fetchPicklist(key, { limit: 100 })
        .then((res: any) => {
          if (!mounted) return;
          const mapped = mapPicklistItems(res, preferName);
          if (!keepFallback || mapped.length > 0) setter(mapped);
        })
        .catch(() => {});
    };

    load('organisation-groups', setGroupOptions);
    load('business-categories', setCategoryOptions);
    load('industries', setIndustryOptions);
    load('organisation-categories', setOrganisationCategoryOptions);
    load('organisation-types', setTypeOptions);
    load('document-types', setDocumentTypeOptions, true);
    load('constitution-types', setConstitutionOptions, true, true);

    if (isCustomerScope) {
      fetchCustomerEligibleParents(isEdit ? initialData?.id : undefined)
        .then((list: any[]) => {
          if (!mounted) return;
          const safeList = Array.isArray(list) ? list : [];
          setParentOrganisationsList(safeList.map((item: any) => ({ id: item.id, name: item.name })));
          setParentCompanyOptions([
            { value: 'Primary', label: 'Primary (Self / Independent Entity)' },
            ...safeList.map((item: any) => ({ value: item.id, label: item.name })),
          ]);
        })
        .catch(() => {
          if (!mounted) return;
          setParentOrganisationsList([]);
          setParentCompanyOptions([{ value: 'Primary', label: 'Primary (Self / Independent Entity)' }]);
        });
    } else {
      fetchPicklist('organisations', { limit: 100 })
        .then((res: any) => {
          if (!mounted) return;
          const list = Array.isArray(res) ? res : res?.data || [];
          setParentOrganisationsList(list.map((item: any) => ({ id: item.id, name: item.name })));
          setParentCompanyOptions([
            { value: 'Primary', label: 'Primary (Self / Independent Entity)' },
            ...list.map((item: any) => ({ value: item.name || item.id, label: item.name })),
          ]);
        })
        .catch(() => {});
    }

    return () => {
      mounted = false;
    };
  }, [fetchPicklist, fetchCustomerEligibleParents, isCustomerScope, isEdit, initialData?.id]);

  useEffect(() => {
    if (defaultsLoaded && formDefaults) {
      if (formDefaults.default_constitution && !constitution) setConstitution(formDefaults.default_constitution);
      if (formDefaults.default_place_of_supply && !placeOfSupply) setPlaceOfSupply(formDefaults.default_place_of_supply);
      if (formDefaults.default_organisation_group_id && !organisationGroupId) {
        setOrganisationGroupId(formDefaults.default_organisation_group_id);
      }
      if (formDefaults.default_business_category_id && !businessCategoryId) {
        setBusinessCategoryId(formDefaults.default_business_category_id);
      }
    }
  }, [defaultsLoaded, formDefaults]);

  const loadCaptcha = useCallback(async () => {
    setLoadingCaptcha(true);
    setGstError('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      if (res.cookies) setGstCookies(res.cookies);
      setCaptchaInput('');
    } catch (err: any) {
      setGstError(err.message || 'Could not load Captcha. Click refresh to retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const handleSelectTaxType = (type: TaxOnboardingType) => {
    setTaxType(type);
    if (type === 'gst') {
      setStep('gst-verify');
      loadCaptcha();
    } else if (type === 'pan') {
      setStep('pan-entry');
      setGstVerified(false);
    } else {
      setStep('form');
      setGstVerified(false);
    }
  };

  const handleBackToOptions = () => setStep('select-tax-type');
  const handleProceedToForm = () => setStep('form');

  const { hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleClearDraft } = useFormDraft({
    formKey: 'quick_gst_onboarding_form',
    formData: {
      taxType, name, logo, code, autoGenerateCode, constitution, organisationGroupId,
      businessCategoryId, businessCategories, parentCompany, industry, organisationCategories,
      orgType, status, gstin, pan, placeOfSupply, addressLine1, addressLine2, city, district,
      state, pincode, contactName, contactPhone, contactEmail, linkedContacts, bankAccounts,
      documentAttachments, additionalAddresses,
    },
    isEdit,
    enabled: !isEdit && Boolean(name || gstin || pan || contactPhone),
    onRestore: (d) => {
      if (d.taxType) setTaxType(d.taxType);
      if (d.name) setName(d.name);
      if (d.logo) setLogo(d.logo);
      if (d.code) setCode(d.code);
      if (d.autoGenerateCode !== undefined) setAutoGenerateCode(d.autoGenerateCode);
      if (d.constitution) setConstitution(d.constitution);
      if (d.organisationGroupId) setOrganisationGroupId(d.organisationGroupId);
      if (d.businessCategoryId) setBusinessCategoryId(d.businessCategoryId);
      if (d.businessCategories) setBusinessCategories(d.businessCategories);
      if (d.parentCompany) setParentCompany(d.parentCompany);
      if (d.industry) setIndustry(d.industry);
      if (d.organisationCategories) setOrganisationCategories(d.organisationCategories);
      if (d.orgType) setOrgType(d.orgType);
      if (d.status) setStatus(d.status);
      if (d.gstin) setGstin(d.gstin);
      if (d.pan) setPan(d.pan);
      if (d.placeOfSupply) setPlaceOfSupply(d.placeOfSupply);
      if (d.addressLine1) setAddressLine1(d.addressLine1);
      if (d.addressLine2) setAddressLine2(d.addressLine2);
      if (d.city) setCity(d.city);
      if (d.district) setDistrict(d.district);
      if (d.state) setState(d.state);
      if (d.pincode) setPincode(d.pincode);
      if (d.contactName) setContactName(d.contactName);
      if (d.contactPhone) setContactPhone(d.contactPhone);
      if (d.contactEmail) setContactEmail(d.contactEmail);
      if (d.linkedContacts) setLinkedContacts(d.linkedContacts);
      if (d.bankAccounts) setBankAccounts(d.bankAccounts);
      if (d.documentAttachments) setDocumentAttachments(d.documentAttachments);
      if (d.additionalAddresses) setAdditionalAddresses(d.additionalAddresses);
      setStep('form');
      showToast('Draft restored successfully', 'success');
    },
  });

  const handleGstinChange = (val: string) => {
    const uppercase = val.toUpperCase().trim();
    setGstin(uppercase);
    setGstVerified(false);
    if (uppercase.length >= 10 && !pan) {
      const extractedPan = uppercase.substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan)) setPan(extractedPan);
    }
    if (uppercase.length >= 2 && !placeOfSupply) {
      const match = INDIAN_STATES_GST_OPTIONS.find((s) => s.value.startsWith(uppercase.substring(0, 2)));
      if (match) setState(match.value);
    }
    if (uppercase.length === 15 && !captchaBase64 && !loadingCaptcha) {
      loadCaptcha();
    }
  };

  const handleVerifyGstInline = async () => {
    if (!gstin.trim() || gstin.trim().length !== 15) {
      setGstError('Please enter a valid 15-digit GSTIN.');
      return;
    }
    if (!captchaInput.trim()) {
      setGstError('Please enter the captcha characters.');
      return;
    }
    setVerifyingGst(true);
    setGstError('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(gstin.trim(), captchaInput.trim(), gstCookies);
      const parsed = parseGstDetailsForForm(details);
      setName(parsed.name);
      setTradeName(parsed.tradeName || parsed.name);
      setTradeNameOptions(parsed.tradeNameOptions || []);
      if (parsed.constitution) setConstitution(parsed.constitution);
      setAddressLine1(parsed.addressLine1);
      setAddressLine2(parsed.addressLine2);
      setCity(parsed.city);
      setDistrict(parsed.district);
      setState(parsed.state);
      setPincode(parsed.pincode);
      if (parsed.pan) setPan(parsed.pan);
      if (parsed.additionalAddresses.length > 0) setAdditionalAddresses(parsed.additionalAddresses);
      setGstVerified(true);
      setStep('form');
      showToast('GST verified! Business details auto-filled.', 'success');
    } catch (err: any) {
      setGstError(err.message || 'Invalid Captcha or failed to fetch GST details.');
      loadCaptcha();
    } finally {
      setVerifyingGst(false);
    }
  };

  useEffect(() => {
    const cleanGst = gstin.trim().toUpperCase();
    const cleanPan = pan.trim().toUpperCase();
    if (cleanGst.length !== 15 && cleanPan.length !== 10) {
      setSharedStatutoryMatches([]);
      return;
    }
    let cancelled = false;
    const timer = setTimeout(() => {
      checkSharedStatutory(
        cleanGst.length === 15 ? cleanGst : undefined,
        cleanPan.length === 10 ? cleanPan : undefined,
        initialData?.id
      )
        .then((res) => {
          if (!cancelled) setSharedStatutoryMatches(res.matches || []);
        })
        .catch(() => {
          if (!cancelled) setSharedStatutoryMatches([]);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [gstin, pan, initialData?.id]);

  const submitQuickForm = async (confirmSharedStatutory: boolean) => {
    const cleanName = name.trim();
    if (!cleanName) {
      showToast('Business legal name is required', 'error');
      return;
    }
    if (!profileApi) {
      const msg = 'BusinessProfileApiAdapter must be explicitly provided for create/update operations.';
      setSaveError(msg);
      showToast(msg, 'error');
      return;
    }

    const resolvedParentOrganisationId =
      !parentCompany || parentCompany === 'Primary'
        ? isEdit
          ? ''
          : undefined
        : isCustomerScope
        ? parentCompany
        : parentOrganisationsList.find((o) => o.name === parentCompany || o.id === parentCompany)?.id || undefined;

    const payload = buildBusinessProfilePayload({
      cleanName, tradeName, confirmSharedStatutory, taxType, logo, code, autoGenerateCode, constitution, organisationGroupId,
      businessCategoryId, businessCategories, parentCompany,
      parentOrganisationId: resolvedParentOrganisationId,
      industry, organisationCategories,
      orgType, status, gstin, pan, placeOfSupply, addressLine1, addressLine2, city, district,
      state, pincode, additionalAddresses, contactName, contactPhone, contactEmail,
      linkedContacts, bankAccounts, documentAttachments,
    });

    setSaving(true);
    setSaveError(null);
    try {
      if (isEdit && initialData?.id) {
        const updatedOrg = await profileApi.updateProfile(initialData.id, payload);
        void handleClearDraft().catch(() => undefined);
        setShowSharedConfirmModal(false);
        showToast('Business profile updated successfully!', 'success');
        if (onSuccess) onSuccess(initialData.id);
        return updatedOrg;
      }

      const normalizedPayload = normalizeCreateBusinessProfilePayload(payload);
      const res = await profileApi.createProfile(normalizedPayload);
      if (res) {
        void handleClearDraft().catch(() => undefined);
        setShowSharedConfirmModal(false);
        showToast('Business successfully onboarded!', 'success');
        if (onProfileCreated) onProfileCreated(res);
        if (onSuccess) onSuccess(res.id);
        return res;
      }
      return undefined;
    } catch (err: any) {
      const errData = err?.response?.data;
      const errCode = errData?.error?.code || errData?.data?.code;
      if (err?.response?.status === 409 && errCode === 'SHARED_STATUTORY_WARNING' && !confirmSharedStatutory) {
        const matches = Array.isArray(errData?.data?.matches) ? errData.data.matches : [];
        if (matches.length > 0) setSharedStatutoryMatches(matches);
        setSharedConflictMessage(
          errData?.message ||
            'This GSTIN/PAN is already registered. Confirm to save as a sister firm / multi-state entity.'
        );
        setShowSharedConfirmModal(true);
        return undefined;
      }
      const msg = extractApiErrorMessage(
        err,
        isEdit ? 'Failed to update business profile' : 'Failed to create business profile'
      );
      setSaveError(msg);
      showToast(msg, 'error');
      return undefined;
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    return submitQuickForm(false);
  };

  const handleConfirmSharedStatutory = async () => {
    return submitQuickForm(true);
  };

  return {
    isEdit, saving, saveError, onDismiss,
    step, setStep, taxType, setTaxType, handleSelectTaxType, handleBackToOptions, handleProceedToForm,
    groupOptions, categoryOptions, constitutionOptions, parentCompanyOptions,
    industryOptions, organisationCategoryOptions, typeOptions, documentTypeOptions,
    name, setName, tradeName, setTradeName: (v: string) => { setTradeName(v); if (tradeNameOptions.includes(v)) setName(v); }, tradeNameOptions,
    sharedStatutoryMatches, showSharedConfirmModal, setShowSharedConfirmModal,
    sharedConflictMessage, handleConfirmSharedStatutory,
    logo, setLogo, code, setCode, autoGenerateCode, setAutoGenerateCode,
    constitution, setConstitution, organisationGroupId, setOrganisationGroupId,
    businessCategoryId, setBusinessCategoryId, businessCategories, setBusinessCategories,
    parentCompany, setParentCompany, industry, setIndustry,
    organisationCategories, setOrganisationCategories, orgType, setOrgType, status, setStatus,
    gstin, setGstin, pan, setPan, placeOfSupply, setPlaceOfSupply,
    addressLine1, setAddressLine1, addressLine2, setAddressLine2,
    city, setCity, district, setDistrict, state, setState, pincode, setPincode,
    additionalAddresses, setAdditionalAddresses,
    contactName, setContactName, contactPhone, setContactPhone, contactEmail, setContactEmail,
    linkedContacts, setLinkedContacts, bankAccounts, setBankAccounts,
    documentAttachments, setDocumentAttachments,
    captchaBase64: useCaptchaImageUrl(captchaBase64), captchaInput, setCaptchaInput, loadingCaptcha, verifyingGst,
    gstVerified, gstError, loadCaptcha, handleGstinChange, handleVerifyGstInline,
    hasDraft, draftTime, handleRestoreDraft, handleDismissDraft, handleSubmit,
    searchCustomerByExactPhone,
  };
}

export type UseQuickGstOnboardingFormReturn = ReturnType<typeof useQuickGstOnboardingForm>;
