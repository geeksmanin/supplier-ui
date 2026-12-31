import React, { useState, useEffect, useCallback } from 'react';
import {
  useToast,
  INDIAN_STATES_GST_OPTIONS,
  useFormDraft,
  useFormDefaults,
  updateTabTitle,
} from '@geeksman/core-ui';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import {
  OfficialGstTaxpayerDetails,
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
} from '../services/gstService';
import { BankAccountItem } from '../../common/BankAccount.types';
import { LinkedContactItem } from '../OrganisationFormPage.desktop';
import { organisationService } from '../services/organisationService';

export interface OrganisationAddressItem {
  id?: string;
  type: string;
  line1: string;
  line2?: string;
  district?: string;
  city: string;
  state: string;
  pinCode: string;
  isPrimary?: boolean;
}

export interface OrganisationDocItem {
  id?: string;
  name: string;
  docType: string;
  fileSize?: string;
  number?: string;
  fileUrl?: string;
  uploadedAt: string;
}

export interface OrganisationFormState {
  code: string;
  autoGenerateCode: boolean;
  name: string;
  logo?: string;
  constitutionType: string;
  organisationGroup: string;
  parentCompany: string;
  industry: string;
  organisationCategories: string[];
  organisationType: string;
  businessCategory: string;
  businessCategories: string[];
  renewAmount: string;
  status: string;
  remarks: string;
  mailingName: string;
  isMailingNameUserEdited: boolean;
  contactPerson: string;
  contactPersonDesignation: string;
  mobileNo: string;
  email: string;
  address: string;
  gstin: string;
  regType: string;
  pan: string;
  isPanUserEdited: boolean;
  placeOfSupply: string;
  additionalAddresses: OrganisationAddressItem[];
  documentAttachments: OrganisationDocItem[];
  bankAccounts: BankAccountItem[];
  linkedContacts: LinkedContactItem[];
}

export interface UseOrganisationFormOptions {
  id?: string;
  initialData?: Partial<OrganisationFormState>;
  fixedType?: string;
  parentFilterMode?: 'exclude_branches' | 'branches_only' | 'all';
  formKey?: string;
  isEdit?: boolean;
  onSuccess?: (data: any) => void;
  onSave?: (payload: any) => Promise<any>;
}

export function useOrganisationForm(options: UseOrganisationFormOptions = {}) {
  const {
    id,
    initialData,
    fixedType,
    parentFilterMode = fixedType === 'BRANCH' ? 'branches_only' : 'exclude_branches',
    formKey = 'contacts:organisation:form',
    isEdit = !!id,
    onSuccess,
    onSave,
  } = options;

  const { showToast } = useToast();
  const { fetchPicklist } = usePicklistMaster();

  const { defaults: formDefaults, loaded: defaultsLoaded } = useFormDefaults('contacts_organisation_form');
  const { defaults: constitutionRules } = useFormDefaults('contacts_constitution_rules');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Core Form State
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

  // Statutory Info
  const [gstin, setGstin] = useState(initialData?.gstin || '');
  const [regType, setRegType] = useState(initialData?.regType || 'Unregistered');
  const [pan, setPan] = useState(initialData?.pan || '');
  const [isPanUserEdited, setIsPanUserEdited] = useState(initialData?.isPanUserEdited || false);
  const [placeOfSupply, setPlaceOfSupply] = useState(initialData?.placeOfSupply || '');

  // Addresses, Docs, Bank Accounts, Linked Contacts
  const [additionalAddresses, setAdditionalAddresses] = useState<OrganisationAddressItem[]>(initialData?.additionalAddresses || []);
  const [documentAttachments, setDocumentAttachments] = useState<OrganisationDocItem[]>(initialData?.documentAttachments || []);
  const [bankAccounts, setBankAccounts] = useState<BankAccountItem[]>(initialData?.bankAccounts || []);
  const [linkedContacts, setLinkedContacts] = useState<LinkedContactItem[]>(initialData?.linkedContacts || []);

  // GST Verification & Captcha States
  const fetchingGstDetails = false;
  const [gstVerifiedDetails, setGstVerifiedDetails] = useState<any>(null);
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');

  // Picklists & Master Data
  const [constitutions, setConstitutions] = useState<any[]>([]);
  const [constitutionOptions, setConstitutionOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [groupOptions, setGroupOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [industryOptions, setIndustryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [typeOptions, setTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [businessCategories, setBusinessCategories] = useState<any[]>([]);
  const [businessCategoryOptions, setBusinessCategoryOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [organisationsList, setOrganisationsList] = useState<any[]>([]);
  const [parentCompanyOptions, setParentCompanyOptions] = useState<Array<{ value: string; label: string }>>([
    { value: 'Primary', label: 'Primary (Self / Independent Entity)' }
  ]);
  const [addressTypeOptions, setAddressTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [existingContactsOptions, setExistingContactsOptions] = useState<Array<{ value: string; label: string; phone?: string; email?: string }>>([]);

  const stateOptions = INDIAN_STATES_GST_OPTIONS;

  // Name & Mailing Name Sync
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

  // Captcha Loader
  const loadCaptcha = useCallback(async () => {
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
  }, []);

  // Handle GSTIN Change
  const handleGstinChange = useCallback((val: string) => {
    const uppercaseGst = val.toUpperCase();
    setGstin(uppercaseGst);
    setGstVerifiedDetails(null);
    setCaptchaInput('');
    setGstErrorMsg('');

    if (uppercaseGst.length === 15) {
      setTimeout(() => {
        loadCaptcha();
      }, 0);
    } else {
      setCaptchaBase64('');
    }

    if (uppercaseGst.trim().length > 0) {
      setRegType(prev => (prev === 'Composition' || prev === 'SEZ / Overseas' ? prev : 'Regular'));
    } else {
      setRegType('Unregistered');
    }

    if (!isPanUserEdited && uppercaseGst.length >= 12) {
      const extractedPan = uppercaseGst.substring(2, 12);
      if (/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(extractedPan) || uppercaseGst.length === 15) {
        setPan(extractedPan);
      }
    }

    if (uppercaseGst.length >= 2) {
      const stateCodePrefix = uppercaseGst.substring(0, 2);
      const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value.startsWith(stateCodePrefix));
      if (matchedState) {
        setPlaceOfSupply(matchedState.value);
      }
    }
  }, [isPanUserEdited, loadCaptcha]);

  // Handle Official GST Autofill Success
  const handleOfficialGstSuccess = useCallback((details: OfficialGstTaxpayerDetails) => {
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

    const nameToUse = (tradeNameVal && tradeNameVal.trim() !== '') ? tradeNameVal.trim() : (legalNameVal && legalNameVal.trim() !== '' ? legalNameVal.trim() : '');
    if (nameToUse) {
      setName(nameToUse);
      if (!mailingName || !isMailingNameUserEdited) {
        setMailingName(nameToUse);
      }
    }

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
      if (match) pinVal = match[0];
    }

    const addrLine1Parts = [bno, st, loc].filter(Boolean);
    const fullLine1 = addrLine1Parts.length > 0 ? addrLine1Parts.join(', ') : principalAddrText;

    if (fullLine1) {
      setAddress(fullLine1);
      setAdditionalAddresses(prev => {
        const withoutBilling = prev.filter(a => a.type !== 'BILLING');
        const billingAddr: OrganisationAddressItem = {
          id: String(Date.now()),
          type: 'BILLING',
          line1: fullLine1,
          line2: '',
          district: cityVal || '',
          city: cityVal || '',
          state: stateVal || '',
          pinCode: pinVal || '',
          isPrimary: true,
        };
        return [billingAddr, ...withoutBilling];
      });
    }

    if (stateVal) {
      const matched = INDIAN_STATES_GST_OPTIONS.find(opt =>
        opt.label.toLowerCase().includes(stateVal.toLowerCase()) ||
        opt.value.toLowerCase().includes(stateVal.toLowerCase())
      );
      if (matched) {
        setPlaceOfSupply(matched.value);
      }
    }

    // Match Registration Type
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
  }, [mailingName, isMailingNameUserEdited, showToast]);

  // Handle Verify GST with Captcha
  const handleVerifyGstWithCaptcha = useCallback(async () => {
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
  }, [gstin, captchaInput, gstCookies, handleOfficialGstSuccess, loadCaptcha]);

  // Draft Data Object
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
    }
  });

  // Fetch Masters
  const fetchMasters = useCallback(async () => {
    try {
      const orgParams: Record<string, any> = {
        limit: 200,
        status: 'ACTIVE',
      };
      if (fixedType !== 'BRANCH' && parentFilterMode !== 'branches_only') {
        orgParams.is_root = true;
      }

      const [
        grps, inds, cats, typs, cnts, orgs, addrTyps, docTyps, consts, bizCats
      ] = await Promise.all([
        fetchPicklist('organisation-groups').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('industries').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('organisation-categories').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('organisation-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('picklist').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        organisationService.fetchOrganisations(orgParams).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('address-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('document-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('constitution-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('business-categories').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } }))
      ]);

      if (consts.data?.data) {
        setConstitutions(consts.data.data);
        setConstitutionOptions(consts.data.data.map((c: any) => ({ value: c.name, label: c.name })));
      }
      if (grps.data?.data) {
        setGroups(grps.data.data);
        setGroupOptions(grps.data.data.map((g: any) => ({ value: g.name, label: g.name })));
      }
      if (inds.data?.data) {
        setIndustries(inds.data.data);
        setIndustryOptions(inds.data.data.map((i: any) => ({ value: i.name, label: i.name })));
      }
      if (cats.data?.data) {
        setCategories(cats.data.data);
        setCategoryOptions(cats.data.data.map((c: any) => ({ value: c.name, label: c.name })));
      }
      if (typs.data?.data) {
        setTypes(typs.data.data);
        setTypeOptions(typs.data.data.map((t: any) => ({ value: t.name, label: t.name })));
      }
      if (bizCats.data?.data) {
        setBusinessCategories(bizCats.data.data);
        setBusinessCategoryOptions(bizCats.data.data.map((b: any) => ({ value: b.name, label: b.name })));
      }

      const fetchedAddrTypes = (addrTyps.data?.data || addrTyps.data || []).map((a: any) => ({
        value: a.name || a.title || a.type,
        label: a.name || a.title || a.type
      }));
      setAddressTypeOptions(fetchedAddrTypes);

      const fetchedDocTypes = (docTyps.data?.data || docTyps.data || []).map((d: any) => ({
        value: d.name || d.title || d.type,
        label: d.name || d.title || d.type
      }));
      setDocumentTypeOptions(fetchedDocTypes);

      if (cnts.data?.data && Array.isArray(cnts.data.data)) {
        setExistingContactsOptions(cnts.data.data.map((c: any) => ({
          value: c.display_name || c.name || `Contact #${c.id}`,
          label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
          phone: c.mobile || c.phone || '',
          email: c.email || ''
        })));
      }

      if (orgs.data?.data && Array.isArray(orgs.data.data)) {
        const uniqueMap = new Map<string, { value: string; label: string }>();
        uniqueMap.set('Primary', { value: 'Primary', label: 'Primary (Self / Independent Entity)' });

        orgs.data.data.forEach((o: any) => {
          // Exclude self if editing
          if (id && (o.id === id || o.code === code)) return;

          if (o.name && !uniqueMap.has(o.name)) {
            uniqueMap.set(o.name, {
              value: o.name,
              label: `${o.name} (${o.code || 'Primary'})`
            });
          }
        });

        setOrganisationsList(orgs.data.data);
        setParentCompanyOptions(Array.from(uniqueMap.values()));
      }

      return {
        groups: grps.data?.data || [],
        industries: inds.data?.data || [],
        categories: cats.data?.data || [],
        types: typs.data?.data || [],
        businessCategories: bizCats.data?.data || []
      };
    } catch (err) {
      console.error('Failed to fetch picklists:', err);
      return { groups: [], industries: [], categories: [], types: [], businessCategories: [] };
    }
  }, [parentFilterMode, id, code]);

  // Hydrate Data on Mount / Edit Mode
  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  useEffect(() => {
    if (!id) return;
    let isCancelled = false;

    const loadOrg = async () => {
      setLoading(true);
      try {
        const [orgRes, addrsRes, cntsRes] = await Promise.all([
          organisationService.getOrganisationById(id).then((data: any) => ({ data: { data } })),
          organisationService.getOrganisationAddresses(id).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
          organisationService.getOrganisationContacts(id).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } }))
        ]);
        if (isCancelled) return;
        const org = orgRes.data?.data || orgRes.data;
        if (org) {
          if (org.code) setCode(org.code);
          if (org.name) {
            setName(org.name);
            updateTabTitle(org.name);
          }
          if (org.logo || org.logo_url) {
            setLogo(org.logo || org.logo_url);
          }
          if (org.constitution_type || org.constitution_type_name) {
            setConstitutionType(org.constitution_type || org.constitution_type_name);
          }
          if (org.organisation_group || org.organisation_group_name) {
            setOrganisationGroup(org.organisation_group || org.organisation_group_name);
          }
          const parentName = org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || '';
          setParentCompany(parentName || 'Primary');
          if (org.industry || org.industry_name) {
            setIndustry(org.industry || org.industry_name);
          }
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
          if (org.contact_person_designation || org.primary_contact_designation) setContactPersonDesignation(org.contact_person_designation || org.primary_contact_designation);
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
      } catch (err) {
        console.error('Failed to load organisation in useOrganisationForm:', err);
      } finally {
        if (!isCancelled) setLoading(false);
      }
    };

    loadOrg();
    return () => { isCancelled = true; };
  }, [id, fixedType]);

  // Build Output Payload for Organisation Save
  const buildPayload = useCallback(() => {
    const attachedMailingName = mailingName.trim() || name.trim();
    const selectedGroupObj = groups.find((g: any) => g.name === organisationGroup);
    const selectedIndustryObj = industries.find((i: any) => i.name === industry);
    const selectedCategoryIds = organisationCategories.map((cat: string) => {
      const match = categories.find((c: any) => c.name === cat || c.id === cat || c.ID === cat);
      return match?.id || match?.ID || cat;
    }).filter(Boolean);
    const typeNameToFind = fixedType || organisationType;
    const selectedTypeObj = types.find((t: any) => t.name === typeNameToFind || t.code === typeNameToFind);
    const selectedBizCatIds = selectedBusinessCategories.map((cat: string) => {
      const match = businessCategories.find((b: any) => b.name === cat || b.id === cat || b.ID === cat);
      return match?.id || match?.ID || cat;
    }).filter(Boolean);
    const selectedBizCatObj = businessCategories.find((b: any) => b.name === businessCategory || b.id === businessCategory);

    return {
      code: autoGenerateCode ? undefined : (code || undefined),
      auto_generate_code: autoGenerateCode,
      name,
      logo: logo || undefined,
      phone: mobileNo || undefined,
      email: email || undefined,
      constitution_type: constitutionType,
      constitution_type_id: constitutions.find((c: any) => c.name === constitutionType)?.id || undefined,
      organisation_group: organisationGroup,
      organisation_group_id: selectedGroupObj?.id || selectedGroupObj?.ID || undefined,
      organisation_group_name: organisationGroup,
      parent_company: parentCompany,
      parent_organisation_id: parentCompany === 'Primary' ? undefined : (organisationsList.find((o: any) => o.name === parentCompany)?.id || undefined),
      industry,
      industry_id: selectedIndustryObj?.id || selectedIndustryObj?.ID || undefined,
      industry_name: industry,
      category_ids: selectedCategoryIds,
      organisation_categories: organisationCategories,
      organisation_type: typeNameToFind || 'BRANCH',
      organisation_type_id: selectedTypeObj?.id || selectedTypeObj?.ID || undefined,
      organisation_type_name: typeNameToFind || 'BRANCH',
      business_category_ids: selectedBizCatIds.length > 0 ? selectedBizCatIds : (selectedBizCatObj ? [selectedBizCatObj.id || selectedBizCatObj.ID] : []),
      business_categories: selectedBusinessCategories,
      business_category: selectedBusinessCategories.join(', ') || businessCategory,
      business_category_id: selectedBizCatIds[0] || selectedBizCatObj?.id || selectedBizCatObj?.ID || undefined,
      business_category_name: selectedBusinessCategories.join(', ') || businessCategory,
      renew_amount: renewAmount ? parseFloat(renewAmount) : 0,
      status,
      remark: remarks,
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
        const cType = fixedType === 'BRANCH' ? 'STAFF' : 'PERSON';
        if (isUuid) {
          return {
            contact_id: c.id,
            contact_type: cType,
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
              email: c.email || '',
              contact_type: cType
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
  }, [
    name, logo, mailingName, autoGenerateCode, code, mobileNo, email, constitutionType, constitutions,
    organisationGroup, groups, parentCompany, organisationsList, industry, industries,
    organisationCategories, categories, fixedType, organisationType, types,
    selectedBusinessCategories, businessCategories, businessCategory, renewAmount,
    status, remarks, contactPerson, contactPersonDesignation, gstin, pan, regType,
    bankAccounts, address, placeOfSupply, linkedContacts, additionalAddresses, documentAttachments
  ]);

  const resetFormState = useCallback((showToastFeedback = true) => {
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
    setGstVerifiedDetails(null);
    clearSavedDraft();
    if (showToastFeedback) {
      showToast('Form cleared', 'info');
    }
  }, [clearSavedDraft, fixedType, isEdit, showToast]);

  return {
    // Core Form Fields & Setters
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

    // Statutory Info
    gstin, setGstin, handleGstinChange,
    regType, setRegType,
    pan, setPan, handlePanChange,
    placeOfSupply, setPlaceOfSupply,

    // Collections
    additionalAddresses, setAdditionalAddresses,
    documentAttachments, setDocumentAttachments,
    bankAccounts, setBankAccounts,
    linkedContacts, setLinkedContacts,

    // Captcha & GST Verification
    fetchingGstDetails,
    gstVerifiedDetails,
    captchaBase64,
    captchaInput, setCaptchaInput,
    loadingCaptcha,
    submittingGstDetails,
    gstErrorMsg,
    loadCaptcha,
    handleVerifyGstWithCaptcha,

    // Picklists & Options
    constitutions, constitutionOptions, setConstitutionOptions,
    groups, groupOptions, setGroupOptions,
    industries, industryOptions, setIndustryOptions,
    categories, categoryOptions, setCategoryOptions,
    types, typeOptions, setTypeOptions,
    businessCategories, businessCategoryOptions, setBusinessCategoryOptions,
    organisationsList,
    parentCompanyOptions, setParentCompanyOptions,
    addressTypeOptions, setAddressTypeOptions,
    documentTypeOptions, setDocumentTypeOptions,
    existingContactsOptions, setExistingContactsOptions,
    stateOptions,

    // States & Hooks
    loading, setLoading,
    saving, setSaving,
    formData,
    hasDraft, draftRestored, draftTime,
    handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab,

    // Actions
    fetchMasters,
    buildPayload,
    resetFormState,
  };
}
