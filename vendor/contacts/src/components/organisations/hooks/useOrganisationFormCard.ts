import { useState, useCallback, useEffect, useMemo } from 'react';
import {
  useToast,
  useFormDraft,
  useFormDefaults,
  fetchPostalCodeDetails,
  uploadMediaFile,
  findMatchingStateOption,
  INDIAN_STATES_GST_OPTIONS,
  SelectOption,
} from '@geeksman/core-ui';
import { useBusinessProfileAgent } from './useBusinessProfileAgent';
import { useCustomerContacts } from '../../../hooks/useCustomerContacts';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import {
  fetchOfficialGstCaptcha,
  fetchOfficialGstTaxpayerDetails,
} from '../services/gstService';
import {
  AddressItemData,
  DocumentItemData,
  ContactPersonItemData,
  BankAccountItemData,
  CreateOrganisationCardProps,
} from '../cards/CreateOrganisationCard.types';
import { OnboardingStage } from '../cards/CreateOrgChatWizard.types';

export const CONSTITUTION_FALLBACK_OPTIONS: SelectOption[] = [
  { value: '', label: 'Select Constitution' },
  { value: 'Private Limited Company', label: 'Private Limited Company' },
  { value: 'Proprietorship', label: 'Proprietorship' },
  { value: 'Partnership', label: 'Partnership' },
  { value: 'Limited Liability Partnership (LLP)', label: 'Limited Liability Partnership (LLP)' },
  { value: 'Public Limited Company', label: 'Public Limited Company' },
  { value: 'Trust / Society / NGO', label: 'Trust / Society / NGO' },
  { value: 'Government Department', label: 'Government Department' },
];
export const CONSTITUTION_OPTIONS = CONSTITUTION_FALLBACK_OPTIONS;

export const ADDRESS_TYPE_FALLBACK_OPTIONS: SelectOption[] = [
  { value: 'REGISTERED', label: 'Registered Office' },
  { value: 'BRANCH', label: 'Branch Office' },
  { value: 'WAREHOUSE', label: 'Warehouse / Godown' },
  { value: 'SHIPPING', label: 'Shipping / Delivery Address' },
  { value: 'BILLING', label: 'Billing Address' },
  { value: 'FACTORY', label: 'Factory / Plant' },
];
export const ADDRESS_TYPE_OPTIONS = ADDRESS_TYPE_FALLBACK_OPTIONS;

export const DOCUMENT_TYPE_FALLBACK_OPTIONS: SelectOption[] = [
  { value: 'GST Certificate', label: 'GST Certificate' },
  { value: 'PAN Card', label: 'PAN Card' },
  { value: 'Certificate of Incorporation', label: 'Certificate of Incorporation (COI)' },
  { value: 'MSME / Udyam Certificate', label: 'MSME / Udyam Certificate' },
  { value: 'FSSAI License', label: 'FSSAI License' },
  { value: 'Drug License', label: 'Drug License' },
  { value: 'Trade License', label: 'Trade License' },
  { value: 'Shop & Establishment', label: 'Shop & Establishment' },
  { value: 'Cancelled Cheque', label: 'Cancelled Cheque / Bank Proof' },
  { value: 'Other', label: 'Other Document' },
];
export const DOCUMENT_TYPE_OPTIONS = DOCUMENT_TYPE_FALLBACK_OPTIONS;

export const BANK_ACCOUNT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'Current', label: 'Current Account' },
  { value: 'Savings', label: 'Savings Account' },
  { value: 'Cash Credit', label: 'Cash Credit (CC)' },
  { value: 'Overdraft', label: 'Overdraft (OD)' },
];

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

  // Statutory Info
  const [gstin, setGstin] = useState(initialData?.tax_number || initialData?.gstin || '');
  const [pan, setPan] = useState(initialData?.registration_number || initialData?.pan || '');
  const [regType, setRegType] = useState(initialData?.reg_type || 'Regular');
  const [placeOfSupply, setPlaceOfSupply] = useState(initialData?.place_of_supply || '');

  // In-Card Captcha State
  const [captchaBase64, setCaptchaBase64] = useState<string>('');
  const [captchaInput, setCaptchaInput] = useState<string>('');
  const [gstCookies, setGstCookies] = useState<string>('');
  const [loadingCaptcha, setLoadingCaptcha] = useState<boolean>(false);
  const [submittingGstDetails, setSubmittingGstDetails] = useState<boolean>(false);
  const [gstErrorMsg, setGstErrorMsg] = useState<string>('');

  // Conversational Onboarding Stage
  const [onboardingStage, setOnboardingStage] = useState<OnboardingStage>(() => {
    if (initialData?.name || initialData?.tax_number || initialData?.gstin || initialData?.registration_number || initialData?.pan) {
      return 'prefilled-card';
    }
    return 'ask-tax-type';
  });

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
      setGstErrorMsg('Could not load Captcha. Click 🔄 to retry.');
    } finally {
      setLoadingCaptcha(false);
    }
  }, []);

  const handleGstinChange = useCallback((val: string) => {
    const cleaned = val.trim().replace(/\s+/g, '').toUpperCase();
    setGstin(cleaned);
    if (cleaned.length === 15) {
      if (!pan) {
        setPan(cleaned.substring(2, 12));
      }
      loadCaptcha();
    }
  }, [pan, loadCaptcha]);

  const selectTaxType = useCallback((type: 'gst' | 'pan' | 'manual') => {
    if (type === 'gst') {
      setOnboardingStage('ask-gstin');
    } else if (type === 'pan') {
      setOnboardingStage('ask-pan');
    } else {
      setOnboardingStage('prefilled-card');
    }
  }, []);

  const submitGstin = useCallback(() => {
    const trimmed = gstin.trim().replace(/\s+/g, '').toUpperCase();
    if (trimmed.length !== 15) {
      showToast('GSTIN must be exactly 15 characters', 'warning');
      return;
    }
    if (!pan) {
      setPan(trimmed.substring(2, 12));
    }
    loadCaptcha();
    setOnboardingStage('ask-captcha');
  }, [gstin, pan, loadCaptcha, showToast]);

  const submitPan = useCallback((panVal: string) => {
    const cleaned = panVal.trim().replace(/\s+/g, '').toUpperCase();
    if (cleaned.length !== 10) {
      showToast('PAN must be exactly 10 characters (e.g. AABCU9603R)', 'warning');
      return;
    }
    setPan(cleaned);
    setOnboardingStage('prefilled-card');
  }, [showToast]);

  const restartOnboarding = useCallback(() => {
    setOnboardingStage('ask-tax-type');
  }, []);

  const handleVerifyGstWithCaptcha = useCallback(async () => {
    const trimmed = gstin.trim().replace(/\s+/g, '').toUpperCase();
    if (trimmed.length !== 15) {
      showToast('GSTIN must be exactly 15 characters', 'warning');
      return;
    }
    if (!captchaInput.trim()) {
      showToast('Please enter the captcha characters', 'warning');
      return;
    }

    setSubmittingGstDetails(true);
    setGstErrorMsg('');
    try {
      const details = await fetchOfficialGstTaxpayerDetails(trimmed, captchaInput.trim(), gstCookies);
      const raw = details.raw || {};
      const pradr = raw.pradr?.addr || {};

      const legalName = details.legalName || raw.lgnm || '';
      const tName = details.tradeName || raw.tradeNam || legalName;
      if (legalName) setName(legalName);
      if (tName) setTradeName(tName);

      // Constitution matching
      const ctb = (details.constitutionOfBusiness || raw.ctb || '').toLowerCase();
      if (ctb) {
        const matched = (constitutionOptions.length > 0 ? constitutionOptions : CONSTITUTION_FALLBACK_OPTIONS).find(opt => {
          if (!opt.value) return false;
          const v = opt.value.toLowerCase();
          return v === ctb || v.includes(ctb) || ctb.includes(v);
        });
        if (matched) setConstitution(matched.value);
      }

      // PAN
      setPan(trimmed.substring(2, 12));

      // Place of supply / State
      const stcd = pradr.stcd || raw.stcd || '';
      if (stcd) setPlaceOfSupply(stcd);

      // Principal Registered Address
      const principalAddrText = details.principalAddress || raw.pradr?.adr || '';
      let matchedState = stcd;
      if (trimmed.length >= 2) {
        const stateCodePrefix = trimmed.substring(0, 2);
        const opt = INDIAN_STATES_GST_OPTIONS.find(o => o.value.startsWith(stateCodePrefix));
        if (opt) matchedState = opt.value;
      }

      const line1 = [pradr.bno, pradr.bnm, pradr.st].filter(Boolean).join(', ') || pradr.loc || principalAddrText || '';
      const line2 = [pradr.loc, pradr.dst].filter(Boolean).join(', ');
      const city = pradr.city || pradr.dst || '';
      const district = pradr.dst || '';
      const state = matchedState || stcd;
      let pinCode = pradr.pncd || '';
      if (!pinCode && principalAddrText) {
        const match = principalAddrText.match(/\b\d{6}\b/);
        if (match) pinCode = match[0];
      }

      if (line1 || city || pinCode) {
        setAddresses(prev => {
          const filtered = prev.filter(a => a.type !== 'REGISTERED');
          return [
            {
              id: 'addr-reg-' + Date.now(),
              type: 'REGISTERED',
              line1,
              line2,
              district,
              city,
              state,
              pinCode,
              isPrimary: true,
            },
            ...filtered,
          ];
        });
      }

      setCaptchaInput('');
      setCaptchaBase64('');
      setOnboardingStage('prefilled-card');
      showToast('GST details verified and auto-filled!', 'success');
    } catch (err: any) {
      const msg = err.response?.data?.message || err.message || 'Incorrect captcha or GSTIN lookup failed';
      setGstErrorMsg(msg);
      showToast(msg, 'error');
      loadCaptcha();
    } finally {
      setSubmittingGstDetails(false);
    }
  }, [gstin, captchaInput, gstCookies, loadCaptcha, showToast]);

  // Multiple Addresses State
  const [addresses, setAddresses] = useState<AddressItemData[]>(initialData?.addresses || []);
  const [editingAddressIndex, setEditingAddressIndex] = useState<number | null>(null);
  const [draftAddrType, setDraftAddrType] = useState('BRANCH');
  const [draftAddrLine, setDraftAddrLine] = useState('');
  const [draftAddrLine2, setDraftAddrLine2] = useState('');
  const [draftAddrCity, setDraftAddrCity] = useState('');
  const [draftAddrDistrict, setDraftAddrDistrict] = useState('');
  const [draftAddrState, setDraftAddrState] = useState('');
  const [draftAddrPin, setDraftAddrPin] = useState('');
  const [loadingPostal, setLoadingPostal] = useState(false);

  const handlePincodeChange = useCallback(async (val: string) => {
    const cleaned = val.replace(/\D/g, '').slice(0, 6);
    setDraftAddrPin(cleaned);
    if (cleaned.length === 6) {
      setLoadingPostal(true);
      try {
        const details = await fetchPostalCodeDetails(cleaned);
        if (details) {
          if (details.state) {
            const matched = findMatchingStateOption(details.state, INDIAN_STATES_GST_OPTIONS);
            setDraftAddrState(matched ? matched.value : details.state);
          }
          if (details.districts && details.districts.length > 0) {
            setDraftAddrDistrict(details.districts[0]);
          } else if (details.city) {
            setDraftAddrDistrict(details.city);
          }
          if (details.city) {
            setDraftAddrCity(details.city);
          } else if (details.districts && details.districts.length > 0) {
            setDraftAddrCity(details.districts[0]);
          }
          if (details.areas && details.areas.length > 0) {
            setDraftAddrLine2((prev) => prev || details.areas[0]);
          }
        }
      } catch (_) {
        // silent fallback
      } finally {
        setLoadingPostal(false);
      }
    }
  }, []);

  const handleSaveAddress = useCallback(() => {
    if (!draftAddrLine.trim() && !draftAddrCity.trim() && !draftAddrPin.trim()) {
      showToast('Please enter address details before adding', 'warning');
      return;
    }
    const newAddr: AddressItemData = {
      id: editingAddressIndex !== null ? addresses[editingAddressIndex]?.id || String(Date.now()) : String(Date.now()),
      type: draftAddrType,
      line1: draftAddrLine.trim(),
      line2: draftAddrLine2.trim() || undefined,
      city: draftAddrCity.trim(),
      district: draftAddrDistrict.trim() || undefined,
      state: draftAddrState.trim(),
      pinCode: draftAddrPin.trim(),
      isPrimary: addresses.length === 0,
    };

    if (editingAddressIndex !== null) {
      setAddresses(prev => {
        const updated = [...prev];
        updated[editingAddressIndex] = newAddr;
        return updated;
      });
      setEditingAddressIndex(null);
      showToast('Address updated', 'success');
    } else {
      setAddresses(prev => [...prev, newAddr]);
      showToast('Address added', 'success');
    }

    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrCity('');
    setDraftAddrDistrict('');
    setDraftAddrState('');
    setDraftAddrPin('');
  }, [draftAddrLine, draftAddrLine2, draftAddrCity, draftAddrDistrict, draftAddrState, draftAddrPin, draftAddrType, editingAddressIndex, addresses, showToast]);

  const handleEditAddress = useCallback((idx: number) => {
    const item = addresses[idx];
    if (!item) return;
    setEditingAddressIndex(idx);
    setDraftAddrType(item.type);
    setDraftAddrLine(item.line1 || '');
    setDraftAddrLine2(item.line2 || '');
    setDraftAddrCity(item.city || '');
    setDraftAddrDistrict(item.district || '');
    setDraftAddrState(item.state || '');
    setDraftAddrPin(item.pinCode || '');
  }, [addresses]);

  const handleCancelAddressEdit = useCallback(() => {
    setEditingAddressIndex(null);
    setDraftAddrLine('');
    setDraftAddrLine2('');
    setDraftAddrCity('');
    setDraftAddrDistrict('');
    setDraftAddrState('');
    setDraftAddrPin('');
  }, []);

  const handleRemoveAddress = useCallback((idx: number) => {
    setAddresses(prev => prev.filter((_, i) => i !== idx));
  }, []);

  // Document Attachments State
  const [documents, setDocuments] = useState<DocumentItemData[]>(initialData?.documents || []);
  const [draftDocType, setDraftDocType] = useState('GST Certificate');
  const [draftDocName, setDraftDocName] = useState('');
  const [draftDocNumber, setDraftDocNumber] = useState('');
  const [draftDocFile, setDraftDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      showToast('File size must be under 20MB', 'warning');
      return;
    }
    setDraftDocFile(file);
    if (!draftDocName) {
      setDraftDocName(file.name.replace(/\.[^/.]+$/, ''));
    }
  }, [draftDocName, showToast]);

  const handleAddDocument = useCallback(async () => {
    if (!draftDocFile && !draftDocName) {
      showToast('Please select a file or enter document name', 'warning');
      return;
    }

    setUploadingDoc(true);
    let uploadedUrl = '';
    let fileSizeStr = draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : '';

    try {
      if (draftDocFile) {
        uploadedUrl = await uploadMediaFile(draftDocFile, 'organisations');
      }

      const newDoc: DocumentItemData = {
        id: 'doc-' + Date.now(),
        name: draftDocName.trim() || draftDocFile?.name || 'Document',
        docType: draftDocType,
        number: draftDocNumber.trim() || undefined,
        fileUrl: uploadedUrl,
        fileSize: fileSizeStr,
        uploadedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      };

      setDocuments(prev => [...prev, newDoc]);
      showToast('Document attached successfully', 'success');

      setDraftDocFile(null);
      setDraftDocName('');
      setDraftDocNumber('');
    } catch (err: any) {
      showToast(err.message || 'Failed to upload document', 'error');
    } finally {
      setUploadingDoc(false);
    }
  }, [draftDocFile, draftDocName, draftDocType, draftDocNumber, showToast]);

  const handleRemoveDocument = useCallback((idx: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== idx));
  }, []);

  // Linked Contact Persons State
  const [contacts, setContacts] = useState<ContactPersonItemData[]>(initialData?.contacts || []);
  const [draftContactName, setDraftContactName] = useState('');
  const [draftContactDesignation, setDraftContactDesignation] = useState('Director');
  const [draftContactDepartment, setDraftContactDepartment] = useState('');
  const [draftContactPhone, setDraftContactPhone] = useState('');
  const [draftContactEmail, setDraftContactEmail] = useState('');
  const [draftContactIsPrimary, setDraftContactIsPrimary] = useState(false);

  // Auto-fetch signed in customer profile to prefill first contact
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (contacts.length > 0) return;
      const profile = await fetchCustomerProfile();
      if (!profile || cancelled) return;
      const fullName = [profile.first_name, profile.last_name].filter(Boolean).join(' ').trim();
      const pName = profile.display_name || fullName || profile.legal_name || '';
      const pPhone = profile.mobile || profile.phone || profile.phone_number || '';
      const pEmail = profile.email || '';
      if (pName || pPhone) {
        setContacts([
          {
            id: 'contact-' + Date.now(),
            name: pName || 'Primary Contact',
            designation: 'Proprietor / Director',
            phone: pPhone,
            email: pEmail,
            is_primary: true,
          },
        ]);
        if (pPhone && !phone) setPhone(pPhone);
        if (pEmail && !email) setEmail(pEmail);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchCustomerProfile, contacts.length, phone, email]);

  const handleAddContact = useCallback(() => {
    if (!draftContactName.trim() && !draftContactPhone.trim()) {
      showToast('Please enter contact person name or phone number', 'warning');
      return;
    }
    const isFirst = contacts.length === 0;
    const newContact: ContactPersonItemData = {
      id: 'contact-' + Date.now(),
      name: draftContactName.trim(),
      designation: draftContactDesignation.trim() || undefined,
      department: draftContactDepartment.trim() || undefined,
      phone: draftContactPhone.trim(),
      email: draftContactEmail.trim() || undefined,
      is_primary: isFirst || draftContactIsPrimary,
    };

    setContacts(prev => {
      let updated = [...prev];
      if (newContact.is_primary) {
        updated = updated.map(c => ({ ...c, is_primary: false }));
      }
      return [...updated, newContact];
    });

    setDraftContactName('');
    setDraftContactDepartment('');
    setDraftContactPhone('');
    setDraftContactEmail('');
    setDraftContactIsPrimary(false);
    showToast('Contact person added', 'success');
  }, [draftContactName, draftContactDesignation, draftContactDepartment, draftContactPhone, draftContactEmail, draftContactIsPrimary, contacts.length, showToast]);

  const handleRemoveContact = useCallback((idx: number) => {
    setContacts(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const handleSetPrimaryContact = useCallback((idx: number) => {
    setContacts(prev => prev.map((c, i) => ({ ...c, is_primary: i === idx })));
  }, []);

  // Multiple Bank Accounts State
  const [bankAccounts, setBankAccounts] = useState<BankAccountItemData[]>(initialData?.bankAccounts || []);
  const [draftBankName, setDraftBankName] = useState('');
  const [draftAccountNumber, setDraftAccountNumber] = useState('');
  const [draftIfscCode, setDraftIfscCode] = useState('');
  const [draftAccountHolder, setDraftAccountHolder] = useState('');
  const [draftAccountType, setDraftAccountType] = useState('Current');
  const [draftBankIsPrimary, setDraftBankIsPrimary] = useState(false);

  const handleAddBank = useCallback(() => {
    if (!draftBankName.trim() && !draftAccountNumber.trim()) {
      showToast('Please enter bank name and account number', 'warning');
      return;
    }
    const isFirst = bankAccounts.length === 0;
    const newBank: BankAccountItemData = {
      id: 'bank-' + Date.now(),
      bank_name: draftBankName.trim(),
      account_number: draftAccountNumber.trim(),
      ifsc_code: draftIfscCode.trim().toUpperCase(),
      account_holder_name: draftAccountHolder.trim() || name.trim() || undefined,
      account_type: draftAccountType,
      is_primary: isFirst || draftBankIsPrimary,
    };

    setBankAccounts(prev => {
      let updated = [...prev];
      if (newBank.is_primary) {
        updated = updated.map(b => ({ ...b, is_primary: false }));
      }
      return [...updated, newBank];
    });

    setDraftBankName('');
    setDraftAccountNumber('');
    setDraftIfscCode('');
    setDraftAccountHolder('');
    setDraftBankIsPrimary(false);
    showToast('Bank account added', 'success');
  }, [draftBankName, draftAccountNumber, draftIfscCode, draftAccountHolder, draftAccountType, draftBankIsPrimary, bankAccounts.length, name, showToast]);

  const handleRemoveBank = useCallback((idx: number) => {
    setBankAccounts(prev => prev.filter((_, i) => i !== idx));
  }, []);

  const handleSetPrimaryBank = useCallback((idx: number) => {
    setBankAccounts(prev => prev.map((b, i) => ({ ...b, is_primary: i === idx })));
  }, []);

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
      const generatedCode = autoGenerateCode || !code.trim()
        ? (gstin.trim() || name.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').substring(0, 10)) + '-' + Math.floor(1000 + Math.random() * 9000)
        : code.trim();

      // Consolidate Address: include draft address if user typed inputs without clicking "+ Add"
      let effectiveAddresses = [...addresses];
      if (draftAddrLine.trim() || draftAddrCity.trim() || draftAddrPin.trim()) {
        if (!draftAddrLine.trim() || !draftAddrCity.trim() || !draftAddrState.trim() || !draftAddrPin.trim()) {
          showToast('Please complete required draft address fields (Address Line, City, State, PIN code)', 'warning');
          setSubmitting(false);
          return;
        }
        effectiveAddresses.push({
          id: 'draft-addr-' + Date.now(),
          type: draftAddrType || 'REGISTERED',
          line1: draftAddrLine.trim(),
          line2: draftAddrLine2.trim() || undefined,
          city: draftAddrCity.trim(),
          district: draftAddrDistrict.trim() || undefined,
          state: draftAddrState.trim(),
          pinCode: draftAddrPin.trim(),
          isPrimary: effectiveAddresses.length === 0,
        });
      }

      // Consolidate Contacts: include draft contact if user typed inputs without clicking "+ Add"
      let effectiveContacts = [...contacts];
      if (draftContactName.trim() || draftContactPhone.trim()) {
        if (!draftContactName.trim() || !draftContactPhone.trim()) {
          showToast('Please enter both contact name and phone number for the draft contact', 'warning');
          setSubmitting(false);
          return;
        }
        effectiveContacts.push({
          id: 'draft-contact-' + Date.now(),
          name: draftContactName.trim(),
          designation: draftContactDesignation.trim() || undefined,
          department: draftContactDepartment.trim() || undefined,
          phone: draftContactPhone.trim(),
          email: draftContactEmail.trim() || undefined,
          is_primary: effectiveContacts.length === 0 || draftContactIsPrimary,
        });
      }

      // Consolidate Bank Accounts: include draft bank account if user typed inputs without clicking "+ Add"
      let effectiveBankAccounts = [...bankAccounts];
      if (draftBankName.trim() || draftAccountNumber.trim() || draftIfscCode.trim()) {
        if (!draftBankName.trim() || !draftAccountNumber.trim()) {
          showToast('Please enter both bank name and account number for the draft bank account', 'warning');
          setSubmitting(false);
          return;
        }
        effectiveBankAccounts.push({
          id: 'draft-bank-' + Date.now(),
          bank_name: draftBankName.trim(),
          account_number: draftAccountNumber.trim(),
          ifsc_code: draftIfscCode.trim().toUpperCase(),
          account_holder_name: draftAccountHolder.trim() || name.trim() || undefined,
          account_type: draftAccountType,
          is_primary: effectiveBankAccounts.length === 0 || draftBankIsPrimary,
        });
      }

      // Consolidate Documents: include draft document if user uploaded file / typed name without clicking "+ Add"
      let effectiveDocuments = [...documents];
      if (draftDocFile || draftDocName.trim()) {
        let uploadedUrl = '';
        if (draftDocFile) {
          try {
            uploadedUrl = await uploadMediaFile(draftDocFile, 'organisations');
          } catch (uploadErr: any) {
            showToast(uploadErr?.message || 'Failed to upload document file. Please retry.', 'error');
            setSubmitting(false);
            return;
          }
        }
        effectiveDocuments.push({
          id: 'draft-doc-' + Date.now(),
          name: draftDocName.trim() || draftDocFile?.name || 'Document',
          docType: draftDocType,
          document_type: draftDocType,
          number: draftDocNumber.trim() || undefined,
          fileUrl: uploadedUrl,
          file_id: uploadedUrl,
          file_url: uploadedUrl,
          fileSize: draftDocFile ? `${(draftDocFile.size / 1024).toFixed(1)} KB` : undefined,
          uploadedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        });
      }

      const primaryContact = effectiveContacts.find(c => c.is_primary) || effectiveContacts[0];

      // Build primary billing address and additional addresses matching backend domain.OrganisationRequest
      const primaryAddr = effectiveAddresses.find(a => a.isPrimary) || effectiveAddresses[0];
      const additionalAddrs = effectiveAddresses.filter(a => a !== primaryAddr);

      const billingAddressPayload = primaryAddr ? {
        type: primaryAddr.type || 'BILLING',
        address_line1: primaryAddr.line1,
        address_line2: primaryAddr.line2,
        city: primaryAddr.city,
        state: primaryAddr.state,
        district: primaryAddr.district,
        postal_code: primaryAddr.pinCode,
        country: 'India',
        is_default: true,
      } : undefined;

      const additionalAddressesPayload = additionalAddrs.map(a => ({
        type: a.type || 'BRANCH',
        address_line1: a.line1,
        address_line2: a.line2,
        city: a.city,
        state: a.state,
        district: a.district,
        postal_code: a.pinCode,
        country: 'India',
        is_default: false,
      }));

      const cleanGstin = gstin.trim().toUpperCase();
      const cleanPan = pan.trim().toUpperCase() || (cleanGstin.length === 15 ? cleanGstin.substring(2, 12) : undefined);
      const effectiveRegType = regType || (cleanGstin ? 'Regular' : 'Unregistered');

      // Format payload conforming strictly to backend domain.OrganisationRequest
      const payload: Record<string, any> = {
        name: name.trim(),
        code: generatedCode,
        organisation_code: generatedCode,
        trade_name: tradeName.trim() || name.trim(),
        gst: cleanGstin || undefined,
        pan: cleanPan || undefined,
        tax_number: cleanGstin || undefined,
        registration_number: cleanPan || undefined,
        reg_type: effectiveRegType,
        registration_type: effectiveRegType,
        constitution: constitution,
        constitution_type: constitution,
        logo: logo.trim() || undefined,
        phone: phone.trim() || primaryContact?.phone || undefined,
        email: email.trim() || primaryContact?.email || undefined,
        remark: remarks.trim() || undefined,
        is_primary: false,
        primary_contact_name: primaryContact?.name || undefined,
        primary_contact_phone: primaryContact?.phone || undefined,
        primary_contact_email: primaryContact?.email || undefined,
        primary_contact_designation: primaryContact?.designation || undefined,
        billing_address: billingAddressPayload,
        shipping_address: billingAddressPayload,
        additional_addresses: additionalAddressesPayload,
        addresses: effectiveAddresses.map(a => ({
          type: a.type,
          is_default: a.isPrimary,
          address_line1: a.line1,
          address_line2: a.line2,
          city: a.city,
          state: a.state,
          district: a.district,
          postal_code: a.pinCode,
          country: 'India',
          gstin: cleanGstin || undefined,
        })),
        bank_accounts: effectiveBankAccounts.map(b => ({
          bank_name: b.bank_name,
          account_number: b.account_number,
          ifsc_code: b.ifsc_code,
          account_holder_name: b.account_holder_name || name.trim(),
          is_primary: b.is_primary,
        })),
        documents: effectiveDocuments.map(d => ({
          name: d.name || 'Document',
          document_type: (d as any).document_type || d.docType || 'Other',
          doc_type: (d as any).document_type || d.docType || 'Other',
          file_id: (d as any).file_id || d.fileUrl || '',
          file_url: d.fileUrl || (d as any).file_id || '',
          number: d.number || (d as any).reference_number || undefined,
          reference_number: d.number || (d as any).reference_number || undefined,
          file_size: d.fileSize,
        })),
        linked_contacts: effectiveContacts.map(c => ({
          name: c.name,
          designation: c.designation,
          department: c.department,
          phone: c.phone,
          email: c.email,
          is_primary: c.is_primary,
        })),
      };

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
    name,
    tradeName,
    code,
    autoGenerateCode,
    constitution,
    logo,
    phone,
    email,
    remarks,
    gstin,
    pan,
    regType,
    addresses,
    documents,
    contacts,
    bankAccounts,
    draftAddrLine,
    draftAddrLine2,
    draftAddrCity,
    draftAddrDistrict,
    draftAddrState,
    draftAddrPin,
    draftAddrType,
    draftContactName,
    draftContactPhone,
    draftContactEmail,
    draftContactDesignation,
    draftContactDepartment,
    draftContactIsPrimary,
    draftBankName,
    draftAccountNumber,
    draftIfscCode,
    draftAccountHolder,
    draftAccountType,
    draftBankIsPrimary,
    draftDocFile,
    draftDocName,
    draftDocType,
    draftDocNumber,
    createBusinessProfile,
    saveContactPerson,
    handleClearDraft,
    onSuccess,
    showToast,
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
