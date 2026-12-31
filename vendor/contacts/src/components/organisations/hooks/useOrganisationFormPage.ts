import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { 
  useToast, 
  useMediaQuery,
  useFormKeyboardShortcuts,
  INDIAN_STATES_GST_OPTIONS,
  useFormDraft,
  useFormDefaults,
  updateTabTitle,
  Loader
} from '@geeksman/core-ui';
import { GstCaptchaModal } from '../../gst/GstCaptchaModal';
import {
  fetchQuickGstDetails,
  OfficialGstTaxpayerDetails,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
  deduplicateTradeNames,
  checkSharedStatutory,
  SharedStatutoryMatch
} from '../services/gstService';
import { OrganisationFormPageDesktop } from '../OrganisationFormPage.desktop';
import { OrganisationFormPageMobile } from '../OrganisationFormPage.mobile';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';

import { OrganisationFormPageProps } from "../OrganisationFormPage.types";

export function useOrganisationFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const roleParam = (searchParams.get('role') || searchParams.get('type') || '').toUpperCase();
  const isSupplierRole = roleParam === 'SUPPLIER' || roleParam === 'VENDOR';
  const isCustomerRole = roleParam === 'CUSTOMER';
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const isEdit = !!id;

  const {
    fetchOrganisations: fetchOrgList,
    getOrganisation,
    fetchOrganisationAddresses,
    fetchOrganisationContacts,
    createOrganisation,
    updateOrganisation,
    searchContactsByPhone,
    searchContacts,
    validateCode: validateOrgCode,
  } = useOrganisations();

  const {
    fetchPicklist,
    createItem: createMasterItem,
  } = usePicklistMaster();

  // Form Defaults & Constitution Rules hooks (Cached in IndexedDB with server fallback)
  const { defaults: formDefaults, loaded: defaultsLoaded } = useFormDefaults('contacts_organisation_form');
  const { defaults: constitutionRules } = useFormDefaults('contacts_constitution_rules');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [code, setCode] = useState('');
  const [autoGenerateCode, setAutoGenerateCode] = useState(!isEdit);
  const [name, setName] = useState('');
  const [tradeName, setTradeName] = useState('');
  const [additionalTradeNames, setAdditionalTradeNames] = useState<string[]>([]);
  const [sharedStatutoryMatches, setSharedStatutoryMatches] = useState<SharedStatutoryMatch[]>([]);
  const [showSharedConfirmModal, setShowSharedConfirmModal] = useState(false);
  const [sharedConflictMessage, setSharedConflictMessage] = useState('');
  const [logo, setLogo] = useState('');
  const [constitutionType, setConstitutionType] = useState('Private Limited');
  const [organisationGroup, setOrganisationGroup] = useState('');
  const [parentCompany, setParentCompany] = useState('Primary');
  const [industry, setIndustry] = useState('');
  const [organisationCategories, setOrganisationCategories] = useState<string[]>([]);
  const [organisationType, setOrganisationType] = useState('');
  const [businessCategory, setBusinessCategory] = useState('');
  const [selectedBusinessCategories, setSelectedBusinessCategories] = useState<string[]>([]);
  const [renewAmount, setRenewAmount] = useState('');
  const [status, setStatus] = useState('Active');
  const [remarks, setRemarks] = useState('');
  const [mailingName, setMailingName] = useState('');
  const [isMailingNameUserEdited, setIsMailingNameUserEdited] = useState(false);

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
  const [contactPerson, setContactPerson] = useState('');
  const [contactPersonDesignation, setContactPersonDesignation] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  
  // Statutory Info State (from spreadsheet requirements)
  const [gstin, setGstin] = useState('');
  const [regType, setRegType] = useState('Unregistered');
  const [pan, setPan] = useState('');
  const [isPanUserEdited, setIsPanUserEdited] = useState(false);
  const [placeOfSupply, setPlaceOfSupply] = useState('');

  // Additional Multiple Addresses & Document Attachments State
  const [additionalAddresses, setAdditionalAddresses] = useState<Array<{ id?: string; type: string; line1: string; line2?: string; district?: string; city: string; state: string; pinCode: string; isPrimary?: boolean }>>([]);
  const [documentAttachments, setDocumentAttachments] = useState<Array<{ id?: string; name: string; docType: string; fileSize?: string; number?: string; fileUrl?: string; uploadedAt: string }>>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);

  const fetchingGstDetails = false;
  const [gstVerifiedDetails, setGstVerifiedDetails] = useState<any>(null);
  const [showCaptchaModal, setShowCaptchaModal] = useState(false);

  // Embedded Captcha & Verification States
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');

  const loadCaptcha = async () => {
    setLoadingCaptcha(true);
    setGstErrorMsg('');
    try {
      const res = await fetchOfficialGstCaptcha();
      setCaptchaBase64(res.captchaBase64 || '');
      if (res.cookies) {
        setGstCookies(res.cookies);
      }
    } catch (err: any) {
      console.error('Failed to load GST Captcha:', err);
      setGstErrorMsg('Could not load Captcha. Click retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  };

  // Master on-the-fly creation configs
  const [masterCreateConfig, setMasterCreateConfig] = useState<any>({
    isOpen: false,
    type: '',
    label: '',
    code: '',
    name: '',
    description: '',
    onSuccess: () => {}
  });
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);

  // Draft auto-save/restore hook
  const formData = {
    code,
    autoGenerateCode,
    name,
    tradeName,
    additionalTradeNames,
    logo,
    constitutionType,
    organisationGroup,
    parentCompany,
    industry,
    organisationCategories,
    organisationType,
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
    linkedContacts: []
  };

  // Linked Contacts State & Existing Contacts Picklist
  const [linkedContacts, setLinkedContacts] = useState<Array<{ id?: string; name: string; designation: string; department?: string; phone: string; email: string; is_primary?: boolean; create_new_contact?: boolean; auto_linked?: boolean }>>([]);
  const [existingContactsOptions, setExistingContactsOptions] = useState<Array<{ value: string; label: string; phone?: string; email?: string }>>([]);
  const [matchedPhoneContactsCount, setMatchedPhoneContactsCount] = useState<number>(0);
  const [isPhoneSearching, setIsPhoneSearching] = useState<boolean>(false);

  const { hasDraft, draftRestored, draftTime, handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab } = useFormDraft({
    formKey: 'contacts:organisation:form',
    formData: { ...formData, linkedContacts },
    isEdit,
    onRestore: (draft) => {
      if (draft.code !== undefined) setCode(draft.code);
      if (draft.autoGenerateCode !== undefined) setAutoGenerateCode(draft.autoGenerateCode);
      if (draft.name !== undefined) setName(draft.name);
      if (draft.tradeName !== undefined) setTradeName(draft.tradeName);
      if (draft.additionalTradeNames !== undefined) setAdditionalTradeNames(draft.additionalTradeNames);
      if (draft.logo !== undefined) setLogo(draft.logo);
      if (draft.constitutionType !== undefined) setConstitutionType(draft.constitutionType);
      if (draft.organisationGroup !== undefined) setOrganisationGroup(draft.organisationGroup);
      if (draft.parentCompany !== undefined) setParentCompany(draft.parentCompany);
      if (draft.industry !== undefined) setIndustry(draft.industry);
      if (draft.organisationCategories !== undefined) {
        setOrganisationCategories(Array.isArray(draft.organisationCategories) ? draft.organisationCategories : [draft.organisationCategories]);
      }
      if (draft.organisationType !== undefined) setOrganisationType(draft.organisationType);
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
    }
  });

  const triggerCreateMaster = (type: string, label: string, onSuccess: (val: string) => void) => {
    setMasterCreateConfig({
      isOpen: true,
      type,
      label,
      code: '',
      name: '',
      description: '',
      onSuccess
    });
    setMasterCodeExists(false);
    setIsMasterValidatingCode(false);
    setHasMasterValidatedCode(false);
  };

  useEffect(() => {
    if (!masterCreateConfig?.isOpen || !masterCreateConfig?.code?.trim()) {
      setMasterCodeExists(false);
      setIsMasterValidatingCode(false);
      setHasMasterValidatedCode(false);
      return;
    }

    const timer = setTimeout(async () => {
      setIsMasterValidatingCode(true);
      setHasMasterValidatedCode(true);
      try {
        let dbType = 'organisation_group';
        const type = masterCreateConfig?.type || '';
        if (type.includes('organisation-groups')) dbType = 'organisation_group';
        else if (type.includes('industries')) dbType = 'industry';
        else if (type.includes('organisation-categories')) dbType = 'organisation_category';
        else if (type.includes('organisation-types')) dbType = 'organisation_type';
        else if (type.includes('business-categories')) dbType = 'business_category';

        const exists = await validateOrgCode(dbType, masterCreateConfig.code.trim());
        setMasterCodeExists(exists);
      } catch (err) {
        console.error('Validation error:', err);
      } finally {
        setIsMasterValidatingCode(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [masterCreateConfig?.code, masterCreateConfig?.type, masterCreateConfig?.isOpen]);

  const handleOfficialGstSuccess = (details: OfficialGstTaxpayerDetails) => {
    const raw = details.raw || {};
    const constitutionVal = raw.ctb || raw.constitution?.value || details.raw?.result?.constitution?.value || '';
    if (constitutionVal) {
      const lowerConst = constitutionVal.toLowerCase();
      if (lowerConst.includes('proprietor')) setConstitutionType('Sole Proprietorship');
      else if (lowerConst.includes('private') || lowerConst.includes('pvt')) setConstitutionType('Private Limited');
      else if (lowerConst.includes('public')) setConstitutionType('Public Limited');
      else if (lowerConst.includes('llp') || lowerConst.includes('limited liability partnership')) setConstitutionType('LLP');
      else if (lowerConst.includes('partnership')) setConstitutionType('Partnership');
      else if (lowerConst.includes('opc') || lowerConst.includes('one person company')) setConstitutionType('One Person Company (OPC)');
      else setConstitutionType(constitutionVal);
    }

    const tradeNameVal = details.tradeName || raw.tradeNam || raw.tradeName || details.raw?.result?.trade_name?.value || '';
    const legalNameVal = details.legalName || raw.lgnm || raw.legalName || details.raw?.result?.legal_name?.value || '';
    const mergedTradeNames = deduplicateTradeNames(
      tradeNameVal,
      details.additionalTradeNames || raw.additionalTradeNames || raw.adtnlTrdNam
    );
    setAdditionalTradeNames(mergedTradeNames);

    const legalToUse = (legalNameVal && legalNameVal.trim() !== '') ? legalNameVal.trim() : tradeNameVal.trim();
    const tradeToUse = (tradeNameVal && tradeNameVal.trim() !== '') ? tradeNameVal.trim() : legalToUse;
    if (legalToUse) {
      setName(legalToUse);
    }
    if (tradeToUse) {
      setTradeName(tradeToUse);
      if (!mailingName || !isMailingNameUserEdited) {
        setMailingName(tradeToUse);
      }
    }

    // Rule 2: Create/populate Address Details from Government API result
    const principalAddrText = details.principalAddress || raw.pradr?.adr || details.raw?.result?.primary_address?.value || '';
    const pradrObj = raw.pradr?.addr || {};
    const bno = pradrObj.bno || '';
    const st = pradrObj.st || '';
    const loc = pradrObj.loc || '';
    const cityVal = pradrObj.dst || pradrObj.city || '';
    const stateVal = pradrObj.stcd || pradrObj.state || '';
    let pinVal = pradrObj.pncd || pradrObj.pincode || '';
    if (!pinVal && principalAddrText) {
      const match = principalAddrText.match(/\b\d{6}\b/);
      if (match) {
        pinVal = match[0];
      }
    }

    const line1Parts = [bno, st, loc].filter(Boolean).join(', ');
    const fullLine1 = line1Parts || principalAddrText || '';

    let matchedStateVal = stateVal;
    if (details.gstin && details.gstin.length >= 2) {
      const stateCodePrefix = details.gstin.substring(0, 2);
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCodePrefix));
      if (matchedState) {
        matchedStateVal = matchedState.value;
      }
    }

    if (fullLine1) {
      setAddress(fullLine1);
      const districtVal = pradrObj.dst || pradrObj.district || cityVal || '';
      const newAddr = {
        id: String(Date.now()),
        type: 'BILLING',
        line1: fullLine1,
        line2: loc,
        district: districtVal,
        city: cityVal,
        state: matchedStateVal,
        pinCode: pinVal,
        isPrimary: true
      };
      setAdditionalAddresses(prev => {
        const filtered = prev.filter(a => a.type !== 'BILLING');
        return [newAddr, ...filtered];
      });
    }

    // Update Statutory Details
    setGstin(details.gstin.toUpperCase());
    if (!isPanUserEdited && details.gstin.length >= 12) {
      const extractedPan = details.gstin.toUpperCase().substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan)) {
        setPan(extractedPan);
      }
    }
    if (details.gstin.length >= 2) {
      const stateCodePrefix = details.gstin.substring(0, 2);
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCodePrefix));
      if (matchedState) setPlaceOfSupply(matchedState.value);
    }

    // Match Registration Type with Taxpayer Type from official GST portal (e.g. Composition, Regular, SEZ)
    const rawTaxpayerType = details.taxpayerType || raw.dty || raw.taxpayerType || details.raw?.result?.tax_payer_type?.value || '';
    if (rawTaxpayerType) {
      const lower = String(rawTaxpayerType).trim().toLowerCase();
      if (lower.includes('composition') || lower.includes('composite') || lower.includes('cmp')) {
        setRegType('Composition');
      } else if (lower.includes('sez') || lower.includes('overseas')) {
        setRegType('SEZ / Overseas');
      } else if (lower.includes('unregistered')) {
        setRegType('Unregistered');
      } else {
        setRegType('Regular');
      }
    } else {
      setRegType('Regular');
    }

    setGstVerifiedDetails({
      legal_name: { value: legalNameVal || '—' },
      trade_name: { value: tradeNameVal || '—' },
      constitution: { value: constitutionVal || '—' },
      tax_payer_type: { value: details.taxpayerType || raw.dty || raw.taxpayerType || details.raw?.result?.tax_payer_type?.value || '—' },
      status: { value: details.status || raw.sts || raw.status || details.raw?.result?.status?.value || '—' },
      state_jurisdiction: { value: details.stateJurisdiction || raw.stj || raw.stateJurisdiction || details.raw?.result?.state_jurisdiction?.value || '—' },
      center_jurisdiction: { value: details.centerJurisdiction || raw.ctj || raw.centerJurisdiction || details.raw?.result?.central_jurisdiction?.value || '' },
      registration_date: { value: details.registrationDate || raw.rgdt || raw.registrationDate || details.raw?.result?.registration_date?.value || '' },
      principal_address: { value: fullLine1 || '—' },
      is_official: true
    });
    showToast('Official Govt GST Taxpayer & Address Details loaded successfully!', 'success');
  };

  // Rule 3: GSTIN & PAN filled inside Statutory Information section MUST be limited strictly to Statutory Information
  const handleGstinChange = (val: string) => {
    const uppercaseGst = val.toUpperCase();
    setGstin(uppercaseGst);
    setGstVerifiedDetails(null);
    setCaptchaInput('');
    setGstErrorMsg('');

    if (uppercaseGst.length === 15) {
      setTimeout(() => {
        loadCaptcha();
      }, 0);
      checkSharedStatutory(uppercaseGst, uppercaseGst.substring(2, 12), isEdit ? id : undefined)
        .then((res) => setSharedStatutoryMatches(Array.isArray(res?.matches) ? res.matches : []))
        .catch(() => setSharedStatutoryMatches([]));
    } else {
      setCaptchaBase64('');
      setSharedStatutoryMatches([]);
    }

    // Auto-update Registration Type based on GSTIN input
    if (uppercaseGst.trim().length > 0) {
      setRegType(prev => (prev === 'Composition' || prev === 'SEZ / Overseas' ? prev : 'Regular'));
    } else {
      setRegType('Unregistered');
    }

    // Auto-extract 10-digit PAN (index 2 to 12) strictly within Statutory section
    if (!isPanUserEdited && uppercaseGst.length >= 12) {
      const extractedPan = uppercaseGst.substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan) || uppercaseGst.length === 15) {
        setPan(extractedPan);
      }
    }

    // Auto-populate Place of Supply strictly within Statutory section
    if (uppercaseGst.length >= 2) {
      const stateCodePrefix = uppercaseGst.substring(0, 2);
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCodePrefix));
      if (matchedState) {
        setPlaceOfSupply(matchedState.value);
      }
    }
  };

  const handleVerifyGstWithCaptcha = async () => {
    if (!gstin || gstin.trim().length !== 15) {
      setGstErrorMsg('GSTIN must be 15 characters long.');
      return;
    }
    if (!captchaInput.trim()) {
      setGstErrorMsg('Please enter Captcha code.');
      return;
    }

    setSubmittingGstDetails(true);
    setGstErrorMsg('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(gstin, captchaInput, gstCookies);
      handleOfficialGstSuccess(details);
    } catch (err: any) {
      console.error('GST verification failed:', err);
      const errMsg = err.response?.data?.error?.message || err.response?.data?.message || err.message || 'Invalid Captcha or verification failed.';
      setGstErrorMsg(errMsg);
      loadCaptcha();
      setCaptchaInput('');
    } finally {
      setSubmittingGstDetails(false);
    }
  };

  const handlePanChange = (val: string) => {
    setPan(val.toUpperCase());
    setIsPanUserEdited(true);
  };

  // Dropdown Picklists
  const [constitutionOptions, setConstitutionOptions] = useState<Array<{ value: string; label: string }>>([
    { value: 'Private Limited', label: 'Private Limited' },
    { value: 'Public Limited', label: 'Public Limited' },
    { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
    { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
    { value: 'Partnership', label: 'Partnership Firm' },
    { value: 'One Person Company (OPC)', label: 'One Person Company (OPC)' }
  ]);
  const [groupOptions, setGroupOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [industryOptions, setIndustryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [categoryOptions, setCategoryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [typeOptions, setTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [businessCategoryOptions, setBusinessCategoryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [businessCategories, setBusinessCategories] = useState<any[]>([]);
  const [organisationsList, setOrganisationsList] = useState<any[]>([]);

  // Full Indian States & Union Territories Master List for Place of Supply (from @geeksman/core-ui)
  const [stateOptions, setStateOptions] = useState<Array<{ value: string; label: string }>>(INDIAN_STATES_GST_OPTIONS);

  const [parentCompanyOptions, setParentCompanyOptions] = useState<Array<{ value: string; label: string }>>([
    { value: 'Primary', label: 'Primary (Self / Independent)' }
  ]);
  const [orgNameToIdMap, setOrgNameToIdMap] = useState<Record<string, string>>({});

  // Dynamic Master Picklists for Address Types & Document Types (Populated Strictly from Backend API)
  const [addressTypeOptions, setAddressTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [constitutions, setConstitutions] = useState<any[]>([]);

  const fetchMasters = async () => {
    try {
      const [grps, inds, cats, typs, orgsRes, cnts, addrTyps, docTyps, consts, bizCats] = await Promise.all([
        fetchPicklist('organisation-groups'),
        fetchPicklist('industries'),
        fetchPicklist('organisation-categories'),
        fetchPicklist('organisation-types'),
        fetchOrgList({ status: 'ACTIVE', is_root: true, limit: 200 }).catch(() => ({ data: [] })),
        searchContacts('', 10).catch(() => []),
        fetchPicklist('address-types'),
        fetchPicklist('document-types'),
        fetchPicklist('constitution-types'),
        fetchPicklist('business-categories')
      ]);

      if (Array.isArray(consts)) {
        setConstitutions(consts);
        setConstitutionOptions(consts.map((c: any) => ({ value: c.name, label: c.name })));
      }

      if (Array.isArray(grps)) {
        setGroups(grps);
        setGroupOptions(grps.map((g: any) => ({ value: g.name, label: g.name })));
      }
      if (Array.isArray(inds)) {
        setIndustries(inds);
        setIndustryOptions(inds.map((i: any) => ({ value: i.name, label: i.name })));
      }
      if (Array.isArray(cats)) {
        setCategories(cats);
        setCategoryOptions(cats.map((c: any) => ({ value: c.name, label: c.name })));
      }
      if (Array.isArray(typs)) {
        setTypes(typs);
        setTypeOptions(typs.map((t: any) => ({ value: t.name, label: t.name })));
      }
      if (Array.isArray(bizCats)) {
        setBusinessCategories(bizCats);
        setBusinessCategoryOptions(bizCats.map((b: any) => ({ value: b.name, label: b.name })));
      }
      
      const fetchedAddrTypes = (Array.isArray(addrTyps) ? addrTyps : []).map((a: any) => ({ value: a.name || a.title || a.type, label: a.name || a.title || a.type }));
      setAddressTypeOptions(fetchedAddrTypes);

      const fetchedDocTypes = (Array.isArray(docTyps) ? docTyps : []).map((d: any) => ({ value: d.name || d.title || d.type, label: d.name || d.title || d.type }));
      setDocumentTypeOptions(fetchedDocTypes);

      if (Array.isArray(cnts)) {
        setExistingContactsOptions(cnts.map((c: any) => ({
          value: c.display_name || c.name || `Contact #${c.id}`,
          label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
          phone: c.mobile || c.phone || '',
          email: c.email || ''
        })));
      }

      const orgsList = orgsRes?.data || [];
      if (Array.isArray(orgsList)) {
        const uniqueMap = new Map<string, { value: string; label: string }>();
        uniqueMap.set('Primary', { value: 'Primary', label: 'Primary (Self / Independent Entity)' });

        orgsList.forEach((o: any) => {
          if (id && (o.id === id || o.code === code)) return;
          if (o.name && !uniqueMap.has(o.name)) {
            uniqueMap.set(o.name, {
              value: o.name,
              label: `${o.name} (${o.code || 'Primary'})`
            });
          }
        });

        setOrganisationsList(orgsList);
        setParentCompanyOptions(Array.from(uniqueMap.values()));
      }
      return {
        groups: Array.isArray(grps) ? grps : [],
        industries: Array.isArray(inds) ? inds : [],
        categories: Array.isArray(cats) ? cats : [],
        types: Array.isArray(typs) ? typs : [],
        businessCategories: Array.isArray(bizCats) ? bizCats : []
      };
    } catch (err) {
      console.error('Failed to fetch picklists:', err);
      return { groups: [], industries: [], categories: [], types: [], businessCategories: [] };
    }
  };

  // Fetch Picklists & Initial Data
  useEffect(() => {
    const initData = async () => {
      const masters = await fetchMasters();

      if (isEdit && id) {
        setLoading(true);
        try {
          const [org, addrsRes, cntsRes] = await Promise.all([
            getOrganisation(id),
            fetchOrganisationAddresses(id).catch(() => []),
            fetchOrganisationContacts(id).catch(() => [])
          ]);
          if (org) {
            if (org.name) {
              try {
                sessionStorage.setItem('org_name_' + id, org.name);
              } catch (_) {}
              updateTabTitle(org.name);
            }
            setCode(org.code || '');
            setName(org.name || '');
            setLogo(org.logo || org.logo_url || '');
            setConstitutionType(org.constitution_type || org.constitution_type_name || 'Private Limited');
            
            const matchedGroup = masters.groups.find((g: any) => g.id === org.organisation_group_id || g.name === org.organisation_group || g.name === org.organisation_group_name);
            setOrganisationGroup(matchedGroup?.name || org.organisation_group?.name || org.organisation_group || org.organisation_group_name || '');
            
            // Backend now populates parent_organisation_name as a flat string via populatePicklistNames
            const parentName = org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || '';
            setParentCompany(parentName || 'Primary');
            
            const matchedIndustry = masters.industries.find((i: any) => i.id === org.industry_id || i.name === org.industry || i.name === org.industry_name);
            setIndustry(matchedIndustry?.name || org.industry?.name || org.industry || org.industry_name || '');
            
            // Hydrate multi-categories
            const rawCatIDs = org.category_ids || [];
            const rawCatNames = org.organisation_categories || org.organisation_category_names || [];
            let resolvedCatNames: string[] = [];
            if (Array.isArray(rawCatNames) && rawCatNames.length > 0) {
              resolvedCatNames = rawCatNames;
            } else if (Array.isArray(rawCatIDs) && rawCatIDs.length > 0) {
              resolvedCatNames = rawCatIDs.map((id: string) => masters.categories.find((c: any) => c.id === id)?.name || id).filter(Boolean);
            }
            setOrganisationCategories(resolvedCatNames);
            
            const isSupplierOrVendor = 
              org.customer_type === 'SUPPLIER' || 
              org.customer_type === 'VENDOR' || 
              org.organisation_type_id?.toLowerCase().includes('supplier') || 
              org.organisation_type_id?.toLowerCase().includes('vendor') ||
              org.organisation_type?.toLowerCase().includes('supplier') ||
              org.organisation_type?.toLowerCase().includes('vendor') ||
              (Array.isArray(org.contacts) && org.contacts.some((c: any) => c.contact_type === 'SUPPLIER' || (Array.isArray(c.roles) && c.roles.some((r: any) => r.role === 'SUPPLIER'))));

            const matchedType = masters.types.find((t: any) => 
              t.id === org.organisation_type_id || 
              t.code === org.organisation_type_id ||
              t.name === org.organisation_type || 
              t.name === org.organisation_type_name ||
              (org.organisation_type_id && (t.id.endsWith(org.organisation_type_id) || org.organisation_type_id.endsWith(t.id))) ||
              (isSupplierOrVendor && (t.name?.toLowerCase().includes('vendor') || t.name?.toLowerCase().includes('supplier') || t.code?.toLowerCase().includes('vendor') || t.code?.toLowerCase().includes('supplier')))
            );
            setOrganisationType(matchedType?.name || org.organisation_type?.name || org.organisation_type || org.organisation_type_name || (isSupplierOrVendor ? (masters.types.find((t: any) => t.name?.toLowerCase().includes('vendor') || t.name?.toLowerCase().includes('supplier'))?.name || '') : ''));
            
            const rawBizCatIDs = org.business_category_ids || (org.business_category_id ? [org.business_category_id] : []);
            const rawBizCatNames = org.business_categories || org.business_category_names || [];
            let resolvedBizCatNames: string[] = [];
            if (Array.isArray(rawBizCatNames) && rawBizCatNames.length > 0) {
              resolvedBizCatNames = rawBizCatNames;
            } else if (Array.isArray(rawBizCatIDs) && rawBizCatIDs.length > 0) {
              resolvedBizCatNames = rawBizCatIDs.map((id: string) => masters.businessCategories.find((b: any) => b.id === id || b.ID === id)?.name || id).filter(Boolean);
            } else if (org.business_category || org.business_category_name) {
              resolvedBizCatNames = [org.business_category || org.business_category_name];
            }
            const matchedBizCat = masters.businessCategories.find((b: any) => b.id === org.business_category_id || b.name === org.business_category || b.name === org.business_category_name);
            setBusinessCategory(resolvedBizCatNames[0] || matchedBizCat?.name || org.business_category?.name || org.business_category || org.business_category_name || '');
            setSelectedBusinessCategories(resolvedBizCatNames);

            setRenewAmount(org.renew_amount ? String(org.renew_amount) : org.renewal_amount ? String(org.renewal_amount) : '');
            setStatus(org.status || (org.is_active ? 'Active' : 'Inactive'));
            setRemarks(org.remarks || org.remark || '');
            setTradeName(org.trade_name || org.tradeName || org.statutory_info?.trade_name || '');
            setMailingName(org.mailing_name || org.name || '');
            setContactPerson(org.contact_person || org.primary_contact_name || '');
            setContactPersonDesignation(org.contact_person_designation || org.primary_contact_designation || '');
            setMobileNo(org.primary_contact_phone || org.mobile_no || '');
            setEmail(org.primary_contact_email || org.email || '');

            // Extract Primary Billing Address
            const primaryAddr = org.billing_address || (Array.isArray(org.addresses) ? org.addresses.find((a: any) => a.type === 'BILLING') : null);
            setAddress(primaryAddr?.address_line1 || org.address || '');
            const rawPOS = primaryAddr?.state || org.place_of_supply || '';
            const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value === rawPOS || opt.label === rawPOS || opt.value.toLowerCase().includes(rawPOS.toLowerCase()) || rawPOS.toLowerCase().includes(opt.value.toLowerCase()));
            setPlaceOfSupply(matchedState ? matchedState.value : rawPOS);

          // Backend now populates gstin, pan, and reg_type as flat strings via populatePicklistNames
          // null.String objects are unwrapped server-side; these are guaranteed plain strings
          const gstVal: string = org.gstin || org.tax_number?.String || org.tax_number || '';
          setGstin(gstVal);
          const rawSavedRegType = org.reg_type || org.registration_type || org.statutory_info?.registration_type || '';
          if (rawSavedRegType) {
            const lower = String(rawSavedRegType).trim().toLowerCase();
            if (lower.includes('composition') || lower.includes('composite') || lower.includes('cmp')) {
              setRegType('Composition');
            } else if (lower.includes('sez') || lower.includes('overseas')) {
              setRegType('SEZ / Overseas');
            } else if (lower.includes('unregistered')) {
              setRegType('Unregistered');
            } else {
              setRegType('Regular');
            }
          } else {
            setRegType(gstVal.trim().length > 0 ? 'Regular' : 'Unregistered');
          }
          const panVal: string = org.pan || org.registration_number?.String || org.registration_number || '';
          setPan(panVal);

          // Parse mapped contacts — contact_person_designation is the canonical virtual field
          // designation_str (previously json:"designation") is now json:"designation_str" to avoid key collision
          let rawMappedList: any[] = [];
          if (Array.isArray(cntsRes) && cntsRes.length > 0) {
            rawMappedList = cntsRes;
          } else if (Array.isArray((cntsRes as any)?.data) && (cntsRes as any).data.length > 0) {
            rawMappedList = (cntsRes as any).data;
          } else if (Array.isArray(org.linked_contacts) && org.linked_contacts.length > 0) {
            rawMappedList = org.linked_contacts;
          } else if (Array.isArray(org.contacts) && org.contacts.length > 0) {
            rawMappedList = org.contacts;
          }

          // Deduplicate by contact ID
          const uniqueMappedMap = new Map<string, any>();
          rawMappedList.filter(Boolean).forEach((c: any) => {
            const cid = c.id || c.contact_id;
            if (cid && !uniqueMappedMap.has(cid)) {
              uniqueMappedMap.set(cid, c);
            }
          });
          const mappedCnts = Array.from(uniqueMappedMap.values());

          if (mappedCnts.length > 0) {
            setLinkedContacts(mappedCnts.map((c: any) => {
              // contact_person_designation is authoritative; fall back to designation_str then raw designation
              const rawDesig = c.contact_person_designation || c.designation_str || c.designation;
              const desig: string = typeof rawDesig === 'object' && rawDesig !== null
                ? (rawDesig.String || rawDesig.string || '')
                : (rawDesig || '');
              return {
                id: c.id || c.contact_id,
                name: c.contact_name || c.display_name || c.name || 'Contact',
                designation: desig,
                department: c.department || '',
                phone: c.mobile || c.phone || '',
                email: c.email || '',
                is_primary: !!(c.is_primary || c.isPrimary),
                create_new_contact: false
              };
            }));
          }

          // Parse additional addresses
          const rawAddrsList = (Array.isArray(addrsRes) && addrsRes.length > 0)
            ? addrsRes
            : (Array.isArray((addrsRes as any)?.data) && (addrsRes as any).data.length > 0)
              ? (addrsRes as any).data
              : (Array.isArray(org.additional_addresses) && org.additional_addresses.length > 0)
                ? org.additional_addresses
                : (Array.isArray(org.addresses) ? org.addresses : []);
          const fetchedAddrs = rawAddrsList;
          if (Array.isArray(fetchedAddrs) && fetchedAddrs.length > 0) {
            setAdditionalAddresses(fetchedAddrs.map((a: any) => ({
              id: a.id,
              type: a.type || 'BRANCH',
              line1: a.address_line1 || a.line1 || '',
              line2: a.address_line2 || a.line2 || '',
              district: a.district || '',
              city: a.city || '',
              state: a.state || '',
              pinCode: a.postal_code || a.pinCode || '',
              isPrimary: a.is_primary || false
            })));
          }
          // Parse document attachments — backend returns field as `documents` (ContactDocument[]) with keys: name, document_type, file_id, file_url
          const fetchedDocs = org.documents || [];
          if (Array.isArray(fetchedDocs) && fetchedDocs.length > 0) {
            setDocumentAttachments(fetchedDocs.map((d: any) => ({
              id: d.id,
              name: d.name || 'Attachment',
              docType: d.document_type || d.docType || 'OTHER',
              fileUrl: d.file_url || d.fileUrl || d.file_id || '',
              fileSize: d.file_size || d.fileSize || 'N/A',
              number: d.number || '',
              uploadedAt: d.created_at || d.uploadedAt || new Date().toISOString()
            })));
          }

          if (Array.isArray(org.bank_accounts)) {
            setBankAccounts(org.bank_accounts);
          }
        }
      } catch (err) {
        console.error('Failed to load organisation data:', err);
      } finally {
        setLoading(false);
      }
    }
  };
    initData();
  }, [id, isEdit]);  // Dynamic Backend Powered Contact Search Function
  const handleContactSearchBackend = async (query: string) => {
    if (!query || query.trim().length < 2) return;
    try {
      const raw = await searchContacts(query, 30);
      if (Array.isArray(raw)) {
        setExistingContactsOptions(raw.map((c: any) => ({
          value: c.display_name || c.name || `Contact #${c.id}`,
          label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
          phone: c.mobile || c.phone || '',
          email: c.email || ''
        })));
      }
    } catch (err) {
      console.error('Backend contact search error:', err);
    }
  };

  const updateLinkedContactRow = (index: number, field: string, value: any) => {
    setLinkedContacts(prev => prev.map((item, idx) => {
      if (idx !== index) return item;
      return { ...item, [field]: value };
    }));
  };

  const setPrimaryLinkedContact = (index: number) => {
    setLinkedContacts(prev => prev.map((item, idx) => ({
      ...item,
      is_primary: idx === index
    })));
  };

  // Real-time phone search to find & auto-link existing contacts
  useEffect(() => {
    if (isEdit) return;
    const cleanPhone = (mobileNo || '').trim();
    const digits = cleanPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setMatchedPhoneContactsCount(0);
      return;
    }

    const timer = setTimeout(async () => {
      setIsPhoneSearching(true);
      try {
        const res = await searchContactsByPhone(cleanPhone);
        const matched = res?.contacts || (Array.isArray(res) ? res : res?.data?.contacts || res?.data || []);
        if (Array.isArray(matched) && matched.length > 0) {
          setMatchedPhoneContactsCount(matched.length);
          setLinkedContacts(prev => {
            const existingIds = new Set(prev.map(c => c.id).filter(Boolean));
            const newToAdd = matched
              .filter((c: any) => c.id && !existingIds.has(c.id))
              .map((c: any) => ({
                id: c.id,
                name: c.display_name || c.name || `Contact #${c.id}`,
                phone: c.phone || c.mobile || cleanPhone,
                email: c.email || '',
                designation: c.designation || '',
                department: c.department || '',
                is_primary: false,
                create_new_contact: false,
                auto_linked: true
              }));
            if (newToAdd.length === 0) return prev;
            const hasPrimary = prev.some(c => c.is_primary);
            if (!hasPrimary && newToAdd.length > 0) {
              newToAdd[0].is_primary = true;
            }
            return [...prev, ...newToAdd];
          });
        } else {
          setMatchedPhoneContactsCount(0);
        }
      } catch (err) {
        console.error('Backend phone search error:', err);
      } finally {
        setIsPhoneSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [mobileNo, isEdit]);

  const basePath = location.pathname.startsWith('/organisations') ? '/organisations' : '/contacts-organisations';

  const handleCancelForm = () => {
    discardAndCloseTab({
      destination: basePath,
      navigateBack: () => navigate(basePath),
      path: location.pathname
    });
  };

  // Keyboard Shortcuts (Ctrl+S for Save, Esc for Back)
  useFormKeyboardShortcuts({
    onSave: () => handleSave(),
    onCancel: handleCancelForm
  });

  // Enter Key Field Stepping
  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      const target = e.target as HTMLElement;
      // Do not step on textareas or save submit buttons
      if (target.tagName === 'TEXTAREA' || (target.tagName === 'BUTTON' && target.getAttribute('type') === 'submit')) return;

      const formElements = Array.from(
        e.currentTarget.querySelectorAll<HTMLElement>(
          'input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]'
        )
      ).filter(el => el.offsetWidth > 0 && el.offsetHeight > 0 && !el.classList.contains('select-close-btn'));

      const index = formElements.indexOf(target);
      if (index >= 0 && index < formElements.length - 1) {
        e.preventDefault();
        const next = formElements[index + 1];
        next.focus();
        if (next instanceof HTMLInputElement && next.type === 'text') {
          next.select();
        }
      }
    }
  };

  const handleCreateMaster = async (type: string, payload: any) => {
    try {
      const created = await createMasterItem(type, payload);
      if (created) {
        await fetchMasters();
        return created.name || created.id || payload.name;
      }
    } catch (err) {
      console.error('Failed to create master:', err);
      showToast('Failed to create master option', 'error');
    }
    return '';
  };

  // Hydrate Tenant-configured Form Defaults in Create Mode (Cached in IndexedDB)
  useEffect(() => {
    if (!isEdit && defaultsLoaded && formDefaults) {
      if (formDefaults.constitution_type_id && constitutions.length > 0) {
        const matched = constitutions.find((c: any) => c.id === formDefaults.constitution_type_id || c.name === formDefaults.constitution_type_id);
        if (matched) setConstitutionType(prev => prev === 'Private Limited' || !prev ? matched.name : prev);
      }
      if (formDefaults.organisation_group_id && groups.length > 0) {
        const matched = groups.find((g: any) => g.id === formDefaults.organisation_group_id || g.name === formDefaults.organisation_group_id);
        if (matched) setOrganisationGroup(prev => !prev ? matched.name : prev);
      }
      if (formDefaults.industry_id && industries.length > 0) {
        const matched = industries.find((i: any) => i.id === formDefaults.industry_id || i.name === formDefaults.industry_id);
        if (matched) setIndustry(prev => !prev ? matched.name : prev);
      }
      if (formDefaults.category_id && categories.length > 0) {
        const matched = categories.find((c: any) => c.id === formDefaults.category_id || c.name === formDefaults.category_id);
        if (matched) setOrganisationCategories(prev => prev.length === 0 ? [matched.name] : prev);
      }
      if (types.length > 0) {
        if (isSupplierRole) {
          const supplierType = types.find((t: any) => t.code === 'SUPPLIER_VENDOR' || t.name === 'Supplier/Vendor' || t.name?.toLowerCase().includes('supplier') || t.name?.toLowerCase().includes('vendor'));
          if (supplierType) setOrganisationType(prev => !prev ? supplierType.name : prev);
        } else if (isCustomerRole) {
          const customerType = types.find((t: any) => t.code === 'CUSTOMER' || t.name === 'Customer');
          if (customerType) setOrganisationType(prev => !prev ? customerType.name : prev);
        } else if (formDefaults.organisation_type_id) {
          const matched = types.find((t: any) => t.id === formDefaults.organisation_type_id || t.name === formDefaults.organisation_type_id);
          if (matched) setOrganisationType(prev => !prev ? matched.name : prev);
        }
      }
      if (formDefaults.business_category_id && businessCategories.length > 0) {
        const matched = businessCategories.find((b: any) => b.id === formDefaults.business_category_id || b.name === formDefaults.business_category_id);
        if (matched) setBusinessCategory(prev => !prev ? matched.name : prev);
      }
      if (formDefaults.default_place_of_supply) {
        setPlaceOfSupply(prev => !prev ? formDefaults.default_place_of_supply : prev);
      }
    }
  }, [isEdit, defaultsLoaded, formDefaults, constitutions, groups, industries, categories, types, businessCategories, isSupplierRole, isCustomerRole]);

  const resetFormState = (showToastFeedback = true) => {
    setCode('');
    setAutoGenerateCode(!isEdit);
    setName('');
    setLogo('');

    // Restore to Tenant Form Defaults (or system fallback)
    let defaultConstitution = 'Private Limited';
    if (formDefaults?.constitution_type_id && constitutions.length > 0) {
      const matched = constitutions.find((c: any) => c.id === formDefaults.constitution_type_id || c.name === formDefaults.constitution_type_id);
      if (matched) defaultConstitution = matched.name;
    }
    setConstitutionType(defaultConstitution);

    let defaultGroup = '';
    if (formDefaults?.organisation_group_id && groups.length > 0) {
      const matched = groups.find((g: any) => g.id === formDefaults.organisation_group_id || g.name === formDefaults.organisation_group_id);
      if (matched) defaultGroup = matched.name;
    }
    setOrganisationGroup(defaultGroup);

    let defaultIndustry = '';
    if (formDefaults?.industry_id && industries.length > 0) {
      const matched = industries.find((i: any) => i.id === formDefaults.industry_id || i.name === formDefaults.industry_id);
      if (matched) defaultIndustry = matched.name;
    }
    setIndustry(defaultIndustry);

    let defaultCategories: string[] = [];
    if (formDefaults?.category_id && categories.length > 0) {
      const matched = categories.find((c: any) => c.id === formDefaults.category_id || c.name === formDefaults.category_id);
      if (matched) defaultCategories = [matched.name];
    }
    setOrganisationCategories(defaultCategories);

    let defaultType = '';
    if (isSupplierRole && types.length > 0) {
      const supplierType = types.find((t: any) => t.code === 'SUPPLIER_VENDOR' || t.name === 'Supplier/Vendor' || t.name?.toLowerCase().includes('supplier') || t.name?.toLowerCase().includes('vendor'));
      if (supplierType) defaultType = supplierType.name;
    } else if (isCustomerRole && types.length > 0) {
      const customerType = types.find((t: any) => t.code === 'CUSTOMER' || t.name === 'Customer');
      if (customerType) defaultType = customerType.name;
    } else if (formDefaults?.organisation_type_id && types.length > 0) {
      const matched = types.find((t: any) => t.id === formDefaults.organisation_type_id || t.name === formDefaults.organisation_type_id);
      if (matched) defaultType = matched.name;
    }
    setOrganisationType(defaultType);

    let defaultBizCat = '';
    let defaultBizCats: string[] = [];
    if (formDefaults?.business_category_id && businessCategories.length > 0) {
      const matched = businessCategories.find((b: any) => b.id === formDefaults.business_category_id || b.name === formDefaults.business_category_id);
      if (matched) {
        defaultBizCat = matched.name;
        defaultBizCats = [matched.name];
      }
    }
    setBusinessCategory(defaultBizCat);
    setSelectedBusinessCategories(defaultBizCats);

    setParentCompany('Primary');
    setRenewAmount('');
    setStatus('Active');
    setRemarks('');
    setTradeName('');
    setAdditionalTradeNames([]);
    setSharedStatutoryMatches([]);
    setShowSharedConfirmModal(false);
    setSharedConflictMessage('');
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
    setPlaceOfSupply(formDefaults?.default_place_of_supply || '');
    setAdditionalAddresses([]);
    setDocumentAttachments([]);
    setBankAccounts([]);
    setLinkedContacts([]);
    setMatchedPhoneContactsCount(0);
    setGstVerifiedDetails(null);
    clearSavedDraft();
    if (showToastFeedback) {
      showToast('Form cleared and reset to defaults', 'success');
    }
  };

  const handleClearForm = () => resetFormState(true);

  const submitOrganisationForm = async (confirmSharedStatutory = false) => {
    if (!name.trim()) {
      showToast('Organisation Name is required', 'error');
      return;
    }

    // Enforce Constitution Minimum Linked Contacts Validation Rule
    const selectedConstObj = constitutions.find((c: any) => c.name === constitutionType || c.id === constitutionType);
    const constId = selectedConstObj?.id || selectedConstObj?.ID || '';
    const constCode = selectedConstObj?.code || '';
    const minRequiredContacts = (constitutionRules?.constitution_min_contacts?.[constId] !== undefined)
      ? Number(constitutionRules?.constitution_min_contacts?.[constId])
      : (constitutionRules?.constitution_min_contacts?.[constCode] !== undefined)
      ? Number(constitutionRules?.constitution_min_contacts?.[constCode])
      : (constitutionRules?.constitution_min_contacts?.[constitutionType] !== undefined)
      ? Number(constitutionRules?.constitution_min_contacts?.[constitutionType])
      : 0;

    const validLinkedContacts = (linkedContacts || []).filter((c: any) => (c.name && c.name.trim()) || c.id || c.contact_id);
    if (minRequiredContacts > 0 && validLinkedContacts.length < minRequiredContacts) {
      showToast(
        `${constitutionType || 'Selected constitution'} requires at least ${minRequiredContacts} linked contact${minRequiredContacts > 1 ? 's' : ''} (currently ${validLinkedContacts.length} added). Please add required contacts before saving.`,
        'error'
      );
      return;
    }

    setSaving(true);

    const attachedMailingName = mailingName.trim() || name.trim();
    const finalLinkedContacts = linkedContacts;

    const selectedGroupObj = groups.find((g: any) => g.name === organisationGroup);
    const selectedIndustryObj = industries.find((i: any) => i.name === industry);
    const selectedCategoryIds = organisationCategories.map((cat: string) => {
      const match = categories.find((c: any) => c.name === cat || c.id === cat || c.ID === cat);
      return match?.id || match?.ID || cat;
    }).filter(Boolean);
    const selectedTypeObj = types.find((t: any) => t.name === organisationType);
    const selectedBizCatIds = selectedBusinessCategories.map((cat: string) => {
      const match = businessCategories.find((b: any) => b.name === cat || b.id === cat || b.ID === cat);
      return match?.id || match?.ID || cat;
    }).filter(Boolean);
    const selectedBizCatObj = businessCategories.find((b: any) => b.name === businessCategory || b.id === businessCategory);

    const payload = {
      code: autoGenerateCode ? undefined : (code || undefined),
      auto_generate_code: autoGenerateCode,
      name,
      trade_name: tradeName.trim() || name.trim(),
      logo: logo ? logo : (isEdit ? '' : undefined),
      phone: mobileNo || undefined,
      email: email || undefined,
      constitution_type: constitutionType,
      constitution_type_id: selectedConstObj?.id || selectedConstObj?.ID || undefined,
      organisation_group: organisationGroup,
      organisation_group_id: selectedGroupObj?.id || selectedGroupObj?.ID || undefined,
      organisation_group_name: organisationGroup,
      parent_company: parentCompany,
      parent_organisation_id: parentCompany === 'Primary' ? undefined : (orgNameToIdMap[parentCompany] || organisationsList.find((o: any) => o.name === parentCompany)?.id || undefined),
      industry,
      industry_id: selectedIndustryObj?.id || selectedIndustryObj?.ID || undefined,
      industry_name: industry,
      category_ids: selectedCategoryIds,
      organisation_categories: organisationCategories,
      organisation_type: organisationType,
      organisation_type_id: selectedTypeObj?.id || selectedTypeObj?.ID || undefined,
      organisation_type_name: organisationType,
      business_category_ids: selectedBizCatIds.length > 0 ? selectedBizCatIds : (selectedBizCatObj ? [selectedBizCatObj.id || selectedBizCatObj.ID] : []),
      business_categories: selectedBusinessCategories,
      business_category: selectedBusinessCategories.join(', ') || businessCategory,
      business_category_id: selectedBizCatIds[0] || selectedBizCatObj?.id || selectedBizCatObj?.ID || undefined,
      business_category_name: selectedBusinessCategories.join(', ') || businessCategory,
      renew_amount: renewAmount ? parseFloat(renewAmount) : 0,
      status,
      // Backend OrganisationRequest expects `remark` (singular) — see domain/organisation.go line 28
      remark: remarks,
      auto_create_default_contact: formDefaults?.auto_create_default_contact !== undefined && formDefaults?.auto_create_default_contact !== null && formDefaults?.auto_create_default_contact !== ''
        ? (formDefaults.auto_create_default_contact === true || formDefaults.auto_create_default_contact === 'true' || formDefaults.auto_create_default_contact === 1 || formDefaults.auto_create_default_contact === '1')
        : undefined,
      mailing_name: attachedMailingName,
      contact_person: contactPerson || attachedMailingName,
      contact_person_designation: contactPersonDesignation,
      primary_contact_name: contactPerson || attachedMailingName,
      primary_contact_phone: mobileNo,
      primary_contact_email: email,
      primary_contact_designation: contactPersonDesignation,
      tax_number: gstin?.trim() || undefined,
      registration_number: pan?.trim() || undefined,
      gst: gstin?.trim() || undefined,
      pan: pan?.trim() || undefined,
      reg_type: regType,
      registration_type: regType,
      confirm_shared_statutory: confirmSharedStatutory || undefined,
      bank_accounts: bankAccounts,
      billing_address: {
        address_line1: address,
        city: '',
        state: placeOfSupply,
        postal_code: '',
        country: 'India'
      },
      linked_contacts: linkedContacts.map(c => {
        const isUuid = c.id && c.id.includes('-');
        if (isUuid) {
          return {
            contact_id: c.id,
            contact_type: 'PERSON',
            designation: c.designation || '',
            department: c.department || '',
            is_poc: c.is_primary || false,
            is_primary: c.is_primary || false
          };
        } else {
          return {
            phone: c.phone || '',
            designation: c.designation || '',
            department: c.department || '',
            is_poc: c.is_primary || false,
            is_primary: c.is_primary || false,
            create_contact: {
              display_name: c.name,
              phone: c.phone || '',
              email: c.email || ''
            }
          };
        }
      }),
      additional_addresses: additionalAddresses.map(a => ({
        type: a.type || 'BRANCH',
        address_line1: a.line1 || '',
        address_line2: a.line2 || '',
        district: a.district || '',
        city: a.city || '',
        state: a.state || '',
        postal_code: a.pinCode || '',
        country: 'India',
        is_default: a.isPrimary || false
      })),
      documents: documentAttachments.map(d => ({
        name: d.name || 'Attachment',
        document_type: d.docType || 'OTHER',
        file_id: d.fileUrl || '',
        number: d.number || ''
      }))
    };

    try {
      let orgIdToUse = id;
      if (isEdit && id) {
        await updateOrganisation(id, payload);
      } else {
        const res = await createOrganisation(payload);
        orgIdToUse = res?.id || res?.ID;
        try {
          const orgName = name.trim();
          if (typeof BroadcastChannel !== 'undefined') {
            const channel = new BroadcastChannel('contacts_channel');
            channel.postMessage({
              type: 'ORGANISATION_CREATED',
              data: {
                id: orgIdToUse,
                name: orgName,
                display_name: orgName,
                company_name: orgName
              }
            });
            channel.close();
          }
          localStorage.setItem('last_created_contact', JSON.stringify({
            id: orgIdToUse,
            name: orgName,
            display_name: orgName,
            company_name: orgName,
            _timestamp: Date.now()
          }));
        } catch (e) {
          console.warn('Cross-tab broadcast error:', e);
        }
      }

      showToast(`Organisation ${isEdit ? 'updated' : 'registered'} successfully!`, 'success');
      setShowSharedConfirmModal(false);
      void clearSavedDraft().catch(() => {});
      resetFormState(false);
      if (orgIdToUse) {
        navigate(`${basePath}/${orgIdToUse}/360`);
      } else {
        navigate(basePath);
      }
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
        return;
      }
      const serverErrMsg = errData?.error?.message || errData?.message || err.message || 'Failed to save organisation';
      showToast(serverErrMsg, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => submitOrganisationForm(false);
  const handleConfirmSharedStatutory = () => submitOrganisationForm(true);

  const asyncParentConfig = {
    url: '/contacts/organisations',
    searchParam: 'search',
    params: { is_root: 'true', limit: '10' },
    transform: (res: any) => {
      const list = res?.data || res || [];
      setOrgNameToIdMap((prev: any) => {
        const next = { ...prev };
        list.forEach((org: any) => {
          if (org && org.name) {
            next[org.name] = org.id;
          }
        });
        return next;
      });
      return list
        .filter((org: any) => !isEdit || org.id !== id)
        .map((org: any) => ({
          value: org.name,
          label: `${org.name} (${org.code || 'Primary'})`
        }));
    }
  };

  const props = {
    isEdit, saving, code, setCode, autoGenerateCode, setAutoGenerateCode,
    name, setName: handleNameChange, tradeName, setTradeName, additionalTradeNames, sharedStatutoryMatches, logo, setLogo, constitutionType, setConstitutionType, constitutionOptions, setConstitutionOptions,
    organisationGroup, setOrganisationGroup, groupOptions, setGroupOptions,
    parentCompany, setParentCompany, parentCompanyOptions, asyncParentConfig,
    industry, setIndustry, industryOptions, setIndustryOptions,
    organisationCategories, setOrganisationCategories, categoryOptions, setCategoryOptions,
    organisationType, setOrganisationType, typeOptions, setTypeOptions,
    businessCategory, setBusinessCategory, businessCategories: selectedBusinessCategories, setBusinessCategories: setSelectedBusinessCategories, businessCategoryOptions, setBusinessCategoryOptions,
    onRefreshMasters: fetchMasters,
    status, setStatus, mailingName, setMailingName: handleMailingNameChange,
    contactPerson, setContactPerson, contactPersonDesignation, setContactPersonDesignation,
    mobileNo, setMobileNo, email, setEmail, address, setAddress,
    gstin, setGstin: handleGstinChange, handleGstinChange, fetchingGstDetails, gstVerifiedDetails, regType, setRegType, pan, setPan, handlePanChange, placeOfSupply, setPlaceOfSupply, stateOptions,
    remarks, setRemarks, linkedContacts, setLinkedContacts, existingContactsOptions,
    matchedPhoneContactsCount, isPhoneSearching, updateLinkedContactRow, setPrimaryLinkedContact,
    additionalAddresses, setAdditionalAddresses, addressTypeOptions, setAddressTypeOptions,
    documentAttachments, setDocumentAttachments, documentTypeOptions, setDocumentTypeOptions,
    bankAccounts, setBankAccounts,
    handleContactSearchBackend,
    setShowCaptchaModal,
    handleSave, handleFormKeyDown, handleClearForm,
    masterCreateConfig, setMasterCreateConfig,
    masterCodeExists, setMasterCodeExists,
    isMasterValidatingCode, setIsMasterValidatingCode,
    hasMasterValidatedCode, setHasMasterValidatedCode,
    triggerCreateMaster, handleCreateMaster,
    hasDraft, handleRestoreDraft, draftRestored, draftTime, discardDraft,
    organisationsList,
    onCancel: handleCancelForm,
    captchaBase64,
    captchaInput,
    setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    handleVerifyGstWithCaptcha
  };


  return {
    loading,
    props,
    showCaptchaModal,
    setShowCaptchaModal,
    gstin,
    pan,
    handleOfficialGstSuccess,
    showSharedConfirmModal,
    setShowSharedConfirmModal,
    sharedConflictMessage,
    handleConfirmSharedStatutory,
  };
}
