import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useToast, useMediaQuery, useFormKeyboardShortcuts, INDIAN_STATES_GST_OPTIONS, useFormDraft, useFormDefaults, type SelectAsyncConfig } from '@geeksman/core-ui';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { useOrganisationFormPageGst } from './useOrganisationFormPageGst';
import { fetchOrganisationMastersHelper, hydrateOrganisationEditData } from './organisationFormHydrate.helper';
import { buildOrganisationSubmitPayload } from './organisationFormSubmit.helper';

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

  const { fetchOrganisations: fetchOrgList, getOrganisation, fetchOrganisationAddresses, fetchOrganisationContacts, createOrganisation, updateOrganisation, searchContactsByPhone, searchContacts } = useOrganisations();
  const { fetchPicklist, createItem: createMasterItem } = usePicklistMaster();
  const { defaults: formDefaults, loaded: defaultsLoaded } = useFormDefaults('contacts_organisation_form');
  const { defaults: constitutionRules } = useFormDefaults('contacts_constitution_rules');

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [code, setCode] = useState('');
  const [autoGenerateCode, setAutoGenerateCode] = useState(!isEdit);
  const [name, setName] = useState('');
  const [tradeName, setTradeName] = useState('');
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
  const [contactPerson, setContactPerson] = useState('');
  const [contactPersonDesignation, setContactPersonDesignation] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstin, setGstin] = useState('');
  const [regType, setRegType] = useState('Unregistered');
  const [pan, setPan] = useState('');
  const [isPanUserEdited, setIsPanUserEdited] = useState(false);
  const [placeOfSupply, setPlaceOfSupply] = useState('');
  const [additionalAddresses, setAdditionalAddresses] = useState<any[]>([]);
  const [documentAttachments, setDocumentAttachments] = useState<any[]>([]);
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [masterCreateConfig, setMasterCreateConfig] = useState<any>({ isOpen: false, type: '', label: '', code: '', name: '', onSuccess: () => { } });
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);
  const [linkedContacts, setLinkedContacts] = useState<any[]>([]);
  const [existingContactsOptions, setExistingContactsOptions] = useState<Array<{ value: string; label: string; phone?: string; email?: string }>>([]);
  const [matchedPhoneContactsCount, setMatchedPhoneContactsCount] = useState<number>(0);
  const [isPhoneSearching, setIsPhoneSearching] = useState<boolean>(false);

  const [constitutionOptions, setConstitutionOptions] = useState<Array<{ value: string; label: string }>>([
    { value: 'Private Limited', label: 'Private Limited' },
    { value: 'Public Limited', label: 'Public Limited' },
    { value: 'LLP', label: 'Limited Liability Partnership (LLP)' },
    { value: 'Partnership', label: 'Partnership' },
    { value: 'Sole Proprietorship', label: 'Sole Proprietorship' },
    { value: 'One Person Company (OPC)', label: 'One Person Company (OPC)' },
    { value: 'Section 8 / NGO', label: 'Section 8 / NGO' },
    { value: 'Government / PSU', label: 'Government / PSU' },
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
  const [stateOptions] = useState<Array<{ value: string; label: string }>>(INDIAN_STATES_GST_OPTIONS);
  const [parentCompanyOptions, setParentCompanyOptions] = useState<Array<{ value: string; label: string }>>([{ value: 'Primary', label: 'Primary (Self / Independent Entity)' }]);
  const [orgNameToIdMap, setOrgNameToIdMap] = useState<Record<string, string>>({});
  const [addressTypeOptions, setAddressTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [constitutions, setConstitutions] = useState<any[]>([]);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!isMailingNameUserEdited || !mailingName.trim() || mailingName === name) setMailingName(val);
  };
  const handleMailingNameChange = (val: string) => {
    setMailingName(val);
    setIsMailingNameUserEdited(true);
  };

  const gstState = useOrganisationFormPageGst({
    isEdit, id, showToast, setName, setTradeName, setMailingName, isMailingNameUserEdited, mailingName,
    setConstitutionType, setAddress, setAdditionalAddresses, gstin, setGstin, pan, setPan, isPanUserEdited,
    setIsPanUserEdited, setPlaceOfSupply, setRegType,
  });

  const handleTradeNameChange = (val: string) => {
    setTradeName(val);
    if (gstState.additionalTradeNames.includes(val)) handleNameChange(val);
  };

  const formData = {
    code, autoGenerateCode, name, tradeName, additionalTradeNames: gstState.additionalTradeNames, logo, constitutionType, organisationGroup, parentCompany, industry,
    organisationCategories, organisationType, businessCategory, businessCategories: selectedBusinessCategories,
    renewAmount, status, remarks, mailingName, isMailingNameUserEdited, contactPerson, contactPersonDesignation, mobileNo, email,
    address, gstin, regType, pan, isPanUserEdited, placeOfSupply, additionalAddresses, documentAttachments, bankAccounts,
  };

  const { hasDraft, draftRestored, draftTime, handleRestoreDraft, discardDraft, clearSavedDraft, discardAndCloseTab } = useFormDraft({
    formKey: 'contacts:organisation:form',
    formData: { ...formData, linkedContacts },
    isEdit,
    onRestore: (draft) => {
      if (draft.code !== undefined) setCode(draft.code);
      if (draft.autoGenerateCode !== undefined) setAutoGenerateCode(draft.autoGenerateCode);
      if (draft.name !== undefined) setName(draft.name);
      if (draft.tradeName !== undefined) setTradeName(draft.tradeName);
      if (draft.additionalTradeNames !== undefined) gstState.setAdditionalTradeNames(draft.additionalTradeNames);
      if (draft.logo !== undefined) setLogo(draft.logo);
      if (draft.constitutionType !== undefined) setConstitutionType(draft.constitutionType);
      if (draft.organisationGroup !== undefined) setOrganisationGroup(draft.organisationGroup);
      if (draft.parentCompany !== undefined) setParentCompany(draft.parentCompany);
      if (draft.industry !== undefined) setIndustry(draft.industry);
      if (draft.organisationCategories !== undefined) setOrganisationCategories(Array.isArray(draft.organisationCategories) ? draft.organisationCategories : [draft.organisationCategories]);
      if (draft.organisationType !== undefined) setOrganisationType(draft.organisationType);
      if (draft.businessCategories !== undefined) {
        const list = Array.isArray(draft.businessCategories) ? draft.businessCategories : [draft.businessCategories];
        setSelectedBusinessCategories(list);
        setBusinessCategory(list[0] || '');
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

  const triggerCreateMaster = (type: string, label: string, onSuccess: (val: string) => void) => {
    setMasterCreateConfig({ isOpen: true, type, label, code: '', name: '', onSuccess });
  };

  const fetchMasters = () =>
    fetchOrganisationMastersHelper({
      fetchPicklist, fetchOrgList, searchContacts, id, code,
      setConstitutions, setConstitutionOptions, setGroups, setGroupOptions,
      setIndustries, setIndustryOptions, setCategories, setCategoryOptions,
      setTypes, setTypeOptions, setBusinessCategories, setBusinessCategoryOptions,
      setAddressTypeOptions, setDocumentTypeOptions, setExistingContactsOptions,
      setOrganisationsList, setParentCompanyOptions,
    });

  useEffect(() => {
    const initData = async () => {
      const masters = await fetchMasters();
      if (isEdit && id) {
        setLoading(true);
        try {
          const [org, addrsRes, cntsRes] = await Promise.all([
            getOrganisation(id),
            fetchOrganisationAddresses(id).catch(() => []),
            fetchOrganisationContacts(id).catch(() => []),
          ]);
          hydrateOrganisationEditData(id, org, addrsRes, cntsRes, masters, {
            setCode, setName, setLogo, setConstitutionType, setOrganisationGroup, setParentCompany,
            setIndustry, setOrganisationCategories, setOrganisationType, setBusinessCategory, setSelectedBusinessCategories,
            setRenewAmount, setStatus, setRemarks, setTradeName, setMailingName, setContactPerson, setContactPersonDesignation,
            setMobileNo, setEmail, setAddress, setPlaceOfSupply, setGstin, setRegType, setPan,
            setLinkedContacts, setAdditionalAddresses, setDocumentAttachments, setBankAccounts,
          });
        } catch (err) {
          console.error('Failed to load organisation data:', err);
        } finally {
          setLoading(false);
        }
      }
    };
    void initData();
  }, [id, isEdit]);

  const handleContactSearchBackend = async (query: string) => {
    if (!query || query.trim().length < 2) return;
    try {
      const raw = await searchContacts(query, 30);
      if (Array.isArray(raw)) {
        setExistingContactsOptions(
          raw.map((c: any) => ({
            value: c.display_name || c.name || `Contact #${c.id}`,
            label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
            phone: c.mobile || c.phone || '',
            email: c.email || '',
          }))
        );
      }
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to search contacts', 'error');
    }
  };

  const updateLinkedContactRow = (index: number, field: string, value: unknown) => {
    setLinkedContacts(prev => prev.map((c, i) => (i === index ? { ...c, [field]: value } : c)));
  };
  const setPrimaryLinkedContact = (index: number) => {
    setLinkedContacts(prev => prev.map((c, i) => ({ ...c, is_primary: i === index })));
  };

  useEffect(() => {
    if (!mobileNo || mobileNo.replace(/\D/g, '').length < 6) {
      setMatchedPhoneContactsCount(0);
      return;
    }
    const timer = setTimeout(async () => {
      setIsPhoneSearching(true);
      try {
        const res = await searchContactsByPhone(mobileNo);
        const rawList = Array.isArray(res) ? res : [];
        setMatchedPhoneContactsCount(rawList.length);
        if (rawList.length > 0) {
          setLinkedContacts(prev => {
            const existingIds = new Set(prev.map(p => p.id).filter(Boolean));
            const newMatches = rawList
              .filter((c: any) => c.id && !existingIds.has(c.id))
              .map((c: any) => ({
                id: c.id, name: c.display_name || c.name || 'Contact', designation: c.designation || 'Key Contact',
                department: c.department || 'General', phone: c.mobile || c.phone || '', email: c.email || '',
                is_primary: prev.length === 0, create_new_contact: false, auto_linked: true,
              }));
            return newMatches.length > 0 ? [...prev, ...newMatches] : prev;
          });
        }
      } finally {
        setIsPhoneSearching(false);
      }
    }, 600);
    return () => clearTimeout(timer);
  }, [mobileNo]);

  const basePath = location.pathname.startsWith('/organisations') ? '/organisations' : '/contacts-organisations';
  const handleCancelForm = () => discardAndCloseTab({ destination: basePath, navigateBack: () => navigate(basePath), path: location.pathname });

  useFormKeyboardShortcuts({ onSave: () => void handleSave(), onCancel: handleCancelForm });

  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter' || e.shiftKey) return;
    const target = e.target as HTMLElement;
    if (target.tagName === 'TEXTAREA' || (target.tagName === 'BUTTON' && target.getAttribute('type') === 'submit')) return;
    const formElements = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('input:not([disabled]), button:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(el => el.offsetWidth > 0 && el.offsetHeight > 0 && !el.classList.contains('select-close-btn'));
    const index = formElements.indexOf(target);
    if (index >= 0 && index < formElements.length - 1) {
      e.preventDefault();
      const next = formElements[index + 1];
      next.focus();
      if (next instanceof HTMLInputElement && next.type === 'text') next.select();
    }
  };

  const handleCreateMaster = async (type: string, payload: any) => {
    try {
      const created = await createMasterItem(type, payload);
      if (created) {
        await fetchMasters();
        return created.name || created.id || payload.name;
      }
    } catch (_) {
      showToast('Failed to create master option', 'error');
    }
    return '';
  };

  useEffect(() => {
    if (isEdit || !defaultsLoaded || !formDefaults) return;
    const pick = (list: any[], target: any) => list.find((x: any) => x.id === target || x.name === target)?.name;
    if (formDefaults.constitution_type_id && constitutions.length > 0) { const n = pick(constitutions, formDefaults.constitution_type_id); if (n) setConstitutionType(prev => (prev === 'Private Limited' || !prev ? n : prev)); }
    if (formDefaults.organisation_group_id && groups.length > 0) { const n = pick(groups, formDefaults.organisation_group_id); if (n) setOrganisationGroup(prev => prev || n); }
    if (formDefaults.industry_id && industries.length > 0) { const n = pick(industries, formDefaults.industry_id); if (n) setIndustry(prev => prev || n); }
    if (formDefaults.category_id && categories.length > 0) { const n = pick(categories, formDefaults.category_id); if (n) setOrganisationCategories(prev => (prev.length === 0 ? [n] : prev)); }
    if (types.length > 0) {
      if (isSupplierRole) { const st = types.find((t: any) => t.code === 'SUPPLIER_VENDOR' || t.name?.toLowerCase().includes('supplier') || t.name?.toLowerCase().includes('vendor')); if (st) setOrganisationType(prev => prev || st.name); }
      else if (isCustomerRole) { const ct = types.find((t: any) => t.code === 'CUSTOMER' || t.name === 'Customer'); if (ct) setOrganisationType(prev => prev || ct.name); }
      else if (formDefaults.organisation_type_id) { const n = pick(types, formDefaults.organisation_type_id); if (n) setOrganisationType(prev => prev || n); }
    }
    if (formDefaults.business_category_id && businessCategories.length > 0) { const n = pick(businessCategories, formDefaults.business_category_id); if (n) setBusinessCategory(prev => prev || n); }
    if (formDefaults.default_place_of_supply) setPlaceOfSupply(prev => prev || formDefaults.default_place_of_supply);
  }, [isEdit, defaultsLoaded, formDefaults, constitutions, groups, industries, categories, types, businessCategories, isSupplierRole, isCustomerRole]);

  const resetFormState = (showToastFeedback = true) => {
    setCode(''); setAutoGenerateCode(!isEdit); setName(''); setLogo('');
    setConstitutionType('Private Limited'); setOrganisationGroup(''); setIndustry(''); setOrganisationCategories([]); setOrganisationType('');
    setBusinessCategory(''); setSelectedBusinessCategories([]); setParentCompany('Primary'); setRenewAmount(''); setStatus('Active'); setRemarks('');
    setTradeName(''); gstState.setAdditionalTradeNames([]); gstState.setSharedStatutoryMatches([]); setShowSharedConfirmModal(false); setSharedConflictMessage('');
    setMailingName(''); setIsMailingNameUserEdited(false); setContactPerson(''); setContactPersonDesignation(''); setMobileNo(''); setEmail('');
    setAddress(''); setGstin(''); setRegType('Unregistered'); setPan(''); setIsPanUserEdited(false); setPlaceOfSupply(formDefaults?.default_place_of_supply || '');
    setAdditionalAddresses([]); setDocumentAttachments([]); setBankAccounts([]); setLinkedContacts([]); setMatchedPhoneContactsCount(0); gstState.setGstVerifiedDetails(null);
    clearSavedDraft();
    if (showToastFeedback) showToast('Form cleared and reset to defaults', 'success');
  };

  const submitOrganisationForm = async (confirmSharedStatutory = false) => {
    if (!name.trim()) { showToast('Organisation Name is required', 'error'); return; }
    const selectedConstObj = constitutions.find((c: any) => c.name === constitutionType || c.id === constitutionType);
    const constId = selectedConstObj?.id || selectedConstObj?.ID || '';
    const constCode = selectedConstObj?.code || '';
    const minReq = constitutionRules?.constitution_min_contacts?.[constId] ?? constitutionRules?.constitution_min_contacts?.[constCode] ?? constitutionRules?.constitution_min_contacts?.[constitutionType] ?? 0;
    const validContacts = (linkedContacts || []).filter((c: any) => (c.name && c.name.trim()) || c.id || c.contact_id);
    if (Number(minReq) > 0 && validContacts.length < Number(minReq)) {
      showToast(`${constitutionType || 'Selected constitution'} requires at least ${minReq} linked contact${Number(minReq) > 1 ? 's' : ''}.`, 'error');
      return;
    }
    setSaving(true);
    const payload = buildOrganisationSubmitPayload({
      autoGenerateCode, code, name, tradeName, logo, isEdit, mobileNo, email, constitutionType, constitutions, organisationGroup, groups,
      parentCompany, orgNameToIdMap, organisationsList, industry, industries, organisationCategories, categories, organisationType, types,
      selectedBusinessCategories, businessCategory, businessCategories, renewAmount, status, remarks, formDefaults, mailingName, contactPerson,
      contactPersonDesignation, gstin, pan, regType, confirmSharedStatutory, bankAccounts, address, placeOfSupply, linkedContacts, additionalAddresses, documentAttachments,
    });
    try {
      let orgIdToUse = id;
      if (isEdit && id) await updateOrganisation(id, payload);
      else {
        const res = await createOrganisation(payload);
        orgIdToUse = res?.id || res?.ID;
      }
      showToast(`Organisation ${isEdit ? 'updated' : 'registered'} successfully!`, 'success');
      setShowSharedConfirmModal(false);
      void clearSavedDraft().catch(() => { });
      resetFormState(false);
      navigate(orgIdToUse ? `${basePath}/${orgIdToUse}/360` : basePath);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { status?: number; data?: { message?: string; error?: { code?: string; message?: string }; data?: { code?: string; matches?: unknown[] } } }; message?: string };
      const errData = axiosErr?.response?.data;
      const errCode = errData?.error?.code || errData?.data?.code;
      if (axiosErr?.response?.status === 409 && errCode === 'SHARED_STATUTORY_WARNING' && !confirmSharedStatutory) {
        const matches = Array.isArray(errData?.data?.matches) ? errData.data.matches : [];
        if (matches.length > 0) gstState.setSharedStatutoryMatches(matches as typeof gstState.sharedStatutoryMatches);
        setSharedConflictMessage(errData?.message || 'This GSTIN/PAN is already registered. Confirm to save as a sister firm / multi-state entity.');
        setShowSharedConfirmModal(true);
        return;
      }
      showToast(errData?.error?.message || errData?.message || axiosErr?.message || 'Failed to save organisation', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = () => submitOrganisationForm(false);
  const handleConfirmSharedStatutory = () => submitOrganisationForm(true);

  const handleMasterCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!masterCreateConfig?.name?.trim() || !masterCreateConfig?.code?.trim() || masterCodeExists) {
      return;
    }
    const payload: any = {
      code: masterCreateConfig.code,
      name: masterCreateConfig.name,
      description: masterCreateConfig.description,
      sort_order: masterCreateConfig.sort_order,
      status: masterCreateConfig.status,
    };
    if (masterCreateConfig.type === 'document-types' || masterCreateConfig.type === 'address-types') {
      payload.owner_entity = 'ORGANISATION';
    }
    void handleCreateMaster(masterCreateConfig.type, payload).then((newName) => {
      if (newName) {
        masterCreateConfig.onSuccess(newName);
      }
      setMasterCreateConfig(null);
    });
  };

  const asyncParentConfig: SelectAsyncConfig = {
    url: '/contacts/organisations',
    searchParam: 'search',
    params: { is_root: 'true', limit: '10' },
    transform: (res: unknown) => {
      type ParentOrgItem = { id?: string; name?: string; code?: string };
      const body = res as { data?: ParentOrgItem[] | { data?: ParentOrgItem[] } } | ParentOrgItem[] | null;
      const nested = !Array.isArray(body) ? body?.data : undefined;
      const list: ParentOrgItem[] = Array.isArray(nested)
        ? nested
        : !Array.isArray(nested) && Array.isArray(nested?.data)
        ? nested.data
        : Array.isArray(body)
        ? body
        : [];
      setOrgNameToIdMap((prev: Record<string, string>) => {
        const next = { ...prev };
        list.forEach((org: ParentOrgItem) => {
          if (org && org.name && org.id) {
            next[org.name] = org.id;
          }
        });
        return next;
      });
      return [
        { value: 'Primary', label: 'Primary (Self / Independent Entity)' },
        ...list
          .filter((org: ParentOrgItem) => org.id !== id && Boolean(org.name))
          .map((org: ParentOrgItem) => ({
            value: org.name as string,
            label: `${org.name} (${org.code || 'Primary'})`,
          })),
      ];
    },
  };

  const props: any = {
    isEdit, saving, code, setCode, autoGenerateCode, setAutoGenerateCode,
    name, setName: handleNameChange, tradeName, setTradeName: handleTradeNameChange,
    additionalTradeNames: gstState.additionalTradeNames, sharedStatutoryMatches: gstState.sharedStatutoryMatches,
    logo, setLogo, constitutionType, setConstitutionType, constitutionOptions, setConstitutionOptions,
    organisationGroup, setOrganisationGroup, groupOptions, setGroupOptions, parentCompany, setParentCompany, parentCompanyOptions, asyncParentConfig,
    industry, setIndustry, industryOptions, setIndustryOptions, organisationCategories, setOrganisationCategories, categoryOptions, setCategoryOptions,
    organisationType, setOrganisationType, typeOptions, setTypeOptions, businessCategory, setBusinessCategory,
    businessCategories: selectedBusinessCategories, setBusinessCategories: setSelectedBusinessCategories, businessCategoryOptions, setBusinessCategoryOptions,
    onRefreshMasters: fetchMasters, status, setStatus, mailingName, setMailingName: handleMailingNameChange,
    contactPerson, setContactPerson, contactPersonDesignation, setContactPersonDesignation, mobileNo, setMobileNo, email, setEmail, address, setAddress,
    gstin, setGstin: gstState.handleGstinChange, handleGstinChange: gstState.handleGstinChange, fetchingGstDetails: false,
    gstVerifiedDetails: gstState.gstVerifiedDetails, regType, setRegType, pan, setPan, handlePanChange: gstState.handlePanChange,
    placeOfSupply, setPlaceOfSupply, stateOptions, remarks, setRemarks, linkedContacts, setLinkedContacts, existingContactsOptions,
    searchContactsByPhone, searchContacts,
    matchedPhoneContactsCount, isPhoneSearching, updateLinkedContactRow, setPrimaryLinkedContact,
    additionalAddresses, setAdditionalAddresses, addressTypeOptions, setAddressTypeOptions, documentAttachments, setDocumentAttachments,
    documentTypeOptions, setDocumentTypeOptions, bankAccounts, setBankAccounts, handleContactSearchBackend, handleSave, handleFormKeyDown,
    onCancel: handleCancelForm, masterCreateConfig, setMasterCreateConfig, masterCodeExists, setMasterCodeExists, isMasterValidatingCode, setIsMasterValidatingCode,
    hasMasterValidatedCode, setHasMasterValidatedCode, triggerCreateMaster, handleCreateMaster, handleMasterCreateSubmit,
    hasDraft, handleRestoreDraft, draftRestored, draftTime, discardDraft, handleClearForm: () => resetFormState(true),
    organisationsList, setShowCaptchaModal: gstState.setShowCaptchaModal,
    captchaBase64: gstState.captchaBase64, captchaInput: gstState.captchaInput, setCaptchaInput: gstState.setCaptchaInput,
    loadingCaptcha: gstState.loadingCaptcha, submittingGstDetails: gstState.submittingGstDetails, gstErrorMsg: gstState.gstErrorMsg,
    loadCaptcha: gstState.loadCaptcha, handleVerifyGstWithCaptcha: gstState.handleVerifyGstWithCaptcha,
  };

  return {
    loading, props, showCaptchaModal: gstState.showCaptchaModal, setShowCaptchaModal: gstState.setShowCaptchaModal,
    gstin, pan, handleOfficialGstSuccess: gstState.handleOfficialGstSuccess,
    showSharedConfirmModal, setShowSharedConfirmModal, sharedConflictMessage, handleConfirmSharedStatutory, isDesktop,
  };
}
