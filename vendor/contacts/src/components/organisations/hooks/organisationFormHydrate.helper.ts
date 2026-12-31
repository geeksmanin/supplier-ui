import { INDIAN_STATES_GST_OPTIONS, updateTabTitle } from '@geeksman/core-ui';

export async function fetchOrganisationMastersHelper(params: {
  fetchPicklist: (type: string) => Promise<any>;
  fetchOrgList: (query: any) => Promise<any>;
  searchContacts: (q: string, limit: number) => Promise<any>;
  id?: string;
  code: string;
  setConstitutions: (v: any[]) => void;
  setConstitutionOptions: (v: any[]) => void;
  setGroups: (v: any[]) => void;
  setGroupOptions: (v: any[]) => void;
  setIndustries: (v: any[]) => void;
  setIndustryOptions: (v: any[]) => void;
  setCategories: (v: any[]) => void;
  setCategoryOptions: (v: any[]) => void;
  setTypes: (v: any[]) => void;
  setTypeOptions: (v: any[]) => void;
  setBusinessCategories: (v: any[]) => void;
  setBusinessCategoryOptions: (v: any[]) => void;
  setAddressTypeOptions: (v: any[]) => void;
  setDocumentTypeOptions: (v: any[]) => void;
  setExistingContactsOptions: (v: any[]) => void;
  setOrganisationsList: (v: any[]) => void;
  setParentCompanyOptions: (v: any[]) => void;
}) {
  const {
    fetchPicklist, fetchOrgList, searchContacts, id, code,
    setConstitutions, setConstitutionOptions, setGroups, setGroupOptions,
    setIndustries, setIndustryOptions, setCategories, setCategoryOptions,
    setTypes, setTypeOptions, setBusinessCategories, setBusinessCategoryOptions,
    setAddressTypeOptions, setDocumentTypeOptions, setExistingContactsOptions,
    setOrganisationsList, setParentCompanyOptions,
  } = params;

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
      fetchPicklist('business-categories'),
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
    setAddressTypeOptions((Array.isArray(addrTyps) ? addrTyps : []).map((a: any) => ({ value: a.name || a.title || a.type, label: a.name || a.title || a.type })));
    setDocumentTypeOptions((Array.isArray(docTyps) ? docTyps : []).map((d: any) => ({ value: d.name || d.title || d.type, label: d.name || d.title || d.type })));

    if (Array.isArray(cnts)) {
      setExistingContactsOptions(
        cnts.map((c: any) => ({
          value: c.display_name || c.name || `Contact #${c.id}`,
          label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
          phone: c.mobile || c.phone || '',
          email: c.email || '',
        }))
      );
    }

    const orgsList = orgsRes?.data || [];
    if (Array.isArray(orgsList)) {
      const uniqueMap = new Map<string, { value: string; label: string }>();
      uniqueMap.set('Primary', { value: 'Primary', label: 'Primary (Self / Independent Entity)' });
      orgsList.forEach((o: any) => {
        if (id && (o.id === id || o.code === code)) return;
        if (o.name && !uniqueMap.has(o.name)) {
          uniqueMap.set(o.name, { value: o.name, label: `${o.name} (${o.code || 'Primary'})` });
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
      businessCategories: Array.isArray(bizCats) ? bizCats : [],
    };
  } catch (err) {
    console.error('Failed to fetch picklists:', err);
    return { groups: [], industries: [], categories: [], types: [], businessCategories: [] };
  }
}

export function hydrateOrganisationEditData(
  id: string,
  org: any,
  addrsRes: any,
  cntsRes: any,
  masters: { groups: any[]; industries: any[]; categories: any[]; types: any[]; businessCategories: any[] },
  setters: Record<string, (v: any) => void>
) {
  if (!org) return;
  if (org.name) {
    try {
      sessionStorage.setItem('org_name_' + id, org.name);
    } catch (_) {}
    updateTabTitle(org.name);
  }
  setters.setCode(org.code || '');
  setters.setName(org.name || '');
  setters.setLogo(org.logo || org.logo_url || '');
  setters.setConstitutionType(org.constitution_type || org.constitution_type_name || 'Private Limited');

  const matchedGroup = masters.groups.find((g: any) => g.id === org.organisation_group_id || g.name === org.organisation_group || g.name === org.organisation_group_name);
  setters.setOrganisationGroup(matchedGroup?.name || org.organisation_group?.name || org.organisation_group || org.organisation_group_name || '');
  setters.setParentCompany(org.parent_organisation_name || org.parent_organisation?.name || org.parent_company || 'Primary');

  const matchedIndustry = masters.industries.find((i: any) => i.id === org.industry_id || i.name === org.industry || i.name === org.industry_name);
  setters.setIndustry(matchedIndustry?.name || org.industry?.name || org.industry || org.industry_name || '');

  const rawCatIDs = org.category_ids || [];
  const rawCatNames = org.organisation_categories || org.organisation_category_names || [];
  const resolvedCatNames = Array.isArray(rawCatNames) && rawCatNames.length > 0
    ? rawCatNames
    : (Array.isArray(rawCatIDs) ? rawCatIDs.map((cid: string) => masters.categories.find((c: any) => c.id === cid)?.name || cid).filter(Boolean) : []);
  setters.setOrganisationCategories(resolvedCatNames);

  const isSupplierOrVendor =
    org.customer_type === 'SUPPLIER' || org.customer_type === 'VENDOR' ||
    org.organisation_type_id?.toLowerCase().includes('supplier') || org.organisation_type_id?.toLowerCase().includes('vendor') ||
    org.organisation_type?.toLowerCase().includes('supplier') || org.organisation_type?.toLowerCase().includes('vendor');

  const matchedType = masters.types.find((t: any) =>
    t.id === org.organisation_type_id || t.code === org.organisation_type_id || t.name === org.organisation_type || t.name === org.organisation_type_name ||
    (org.organisation_type_id && (t.id.endsWith(org.organisation_type_id) || org.organisation_type_id.endsWith(t.id))) ||
    (isSupplierOrVendor && (t.name?.toLowerCase().includes('vendor') || t.name?.toLowerCase().includes('supplier')))
  );
  setters.setOrganisationType(matchedType?.name || org.organisation_type?.name || org.organisation_type || org.organisation_type_name || '');

  const rawBizCatIDs = org.business_category_ids || (org.business_category_id ? [org.business_category_id] : []);
  const rawBizCatNames = org.business_categories || org.business_category_names || [];
  let resolvedBizCatNames: string[] = [];
  if (Array.isArray(rawBizCatNames) && rawBizCatNames.length > 0) resolvedBizCatNames = rawBizCatNames;
  else if (Array.isArray(rawBizCatIDs) && rawBizCatIDs.length > 0) resolvedBizCatNames = rawBizCatIDs.map((bid: string) => masters.businessCategories.find((b: any) => b.id === bid || b.ID === bid)?.name || bid).filter(Boolean);
  else if (org.business_category || org.business_category_name) resolvedBizCatNames = [org.business_category || org.business_category_name];
  const matchedBizCat = masters.businessCategories.find((b: any) => b.id === org.business_category_id || b.name === org.business_category || b.name === org.business_category_name);
  setters.setBusinessCategory(resolvedBizCatNames[0] || matchedBizCat?.name || org.business_category?.name || org.business_category || org.business_category_name || '');
  setters.setSelectedBusinessCategories(resolvedBizCatNames);

  setters.setRenewAmount(org.renew_amount ? String(org.renew_amount) : org.renewal_amount ? String(org.renewal_amount) : '');
  setters.setStatus(org.status || (org.is_active ? 'Active' : 'Inactive'));
  setters.setRemarks(org.remarks || org.remark || '');
  setters.setTradeName(org.trade_name || org.tradeName || org.statutory_info?.trade_name || '');
  setters.setMailingName(org.mailing_name || org.name || '');
  setters.setContactPerson(org.contact_person || org.primary_contact_name || '');
  setters.setContactPersonDesignation(org.contact_person_designation || org.primary_contact_designation || '');
  setters.setMobileNo(org.primary_contact_phone || org.mobile_no || '');
  setters.setEmail(org.primary_contact_email || org.email || '');

  const primaryAddr = org.billing_address || (Array.isArray(org.addresses) ? org.addresses.find((a: any) => a.type === 'BILLING') : null);
  setters.setAddress(primaryAddr?.address_line1 || org.address || '');
  const rawPOS = primaryAddr?.state || org.place_of_supply || '';
  const matchedState = INDIAN_STATES_GST_OPTIONS.find(opt => opt.value === rawPOS || opt.label === rawPOS || opt.value.toLowerCase().includes(rawPOS.toLowerCase()) || rawPOS.toLowerCase().includes(opt.value.toLowerCase()));
  setters.setPlaceOfSupply(matchedState ? matchedState.value : rawPOS);

  const gstVal: string = org.gstin || org.tax_number?.String || org.tax_number || '';
  setters.setGstin(gstVal);
  const rawSavedRegType = org.reg_type || org.registration_type || org.statutory_info?.registration_type || '';
  if (rawSavedRegType) {
    const lower = String(rawSavedRegType).trim().toLowerCase();
    if (lower.includes('composition') || lower.includes('composite') || lower.includes('cmp')) setters.setRegType('Composition');
    else if (lower.includes('sez') || lower.includes('overseas')) setters.setRegType('SEZ / Overseas');
    else if (lower.includes('unregistered')) setters.setRegType('Unregistered');
    else setters.setRegType('Regular');
  } else {
    setters.setRegType(gstVal.trim().length > 0 ? 'Regular' : 'Unregistered');
  }
  setters.setPan(org.pan || org.registration_number?.String || org.registration_number || '');

  let rawMappedList: any[] = [];
  if (Array.isArray(cntsRes) && cntsRes.length > 0) rawMappedList = cntsRes;
  else if (Array.isArray((cntsRes as any)?.data) && (cntsRes as any).data.length > 0) rawMappedList = (cntsRes as any).data;
  else if (Array.isArray(org.linked_contacts) && org.linked_contacts.length > 0) rawMappedList = org.linked_contacts;
  else if (Array.isArray(org.contacts) && org.contacts.length > 0) rawMappedList = org.contacts;

  const uniqueMappedMap = new Map<string, any>();
  rawMappedList.filter(Boolean).forEach((c: any) => {
    const cid = c.id || c.contact_id;
    if (cid && !uniqueMappedMap.has(cid)) uniqueMappedMap.set(cid, c);
  });
  const mappedCnts = Array.from(uniqueMappedMap.values());
  if (mappedCnts.length > 0) {
    setters.setLinkedContacts(
      mappedCnts.map((c: any) => {
        const rawDesig = c.contact_person_designation || c.designation_str || c.designation;
        const desig = typeof rawDesig === 'object' && rawDesig !== null ? (rawDesig.String || rawDesig.string || '') : (rawDesig || '');
        return { id: c.id || c.contact_id, name: c.contact_name || c.display_name || c.name || 'Contact', designation: desig, department: c.department || '', phone: c.mobile || c.phone || '', email: c.email || '', is_primary: !!(c.is_primary || c.isPrimary), create_new_contact: false };
      })
    );
  }

  const fetchedAddrs = (Array.isArray(addrsRes) && addrsRes.length > 0) ? addrsRes : (Array.isArray((addrsRes as any)?.data) && (addrsRes as any).data.length > 0) ? (addrsRes as any).data : (Array.isArray(org.additional_addresses) && org.additional_addresses.length > 0) ? org.additional_addresses : (Array.isArray(org.addresses) ? org.addresses : []);
  if (Array.isArray(fetchedAddrs) && fetchedAddrs.length > 0) {
    setters.setAdditionalAddresses(fetchedAddrs.map((a: any) => ({ id: a.id, type: a.type || 'BRANCH', line1: a.address_line1 || a.line1 || '', line2: a.address_line2 || a.line2 || '', district: a.district || '', city: a.city || '', state: a.state || '', pinCode: a.postal_code || a.pinCode || '', isPrimary: a.is_primary || false })));
  }

  const fetchedDocs = org.documents || [];
  if (Array.isArray(fetchedDocs) && fetchedDocs.length > 0) {
    setters.setDocumentAttachments(fetchedDocs.map((d: any) => ({ id: d.id, name: d.name || 'Attachment', docType: d.document_type || d.docType || 'OTHER', fileUrl: d.file_url || d.fileUrl || d.file_id || '', fileSize: d.file_size || d.fileSize || 'N/A', number: d.number || '', uploadedAt: d.created_at || d.uploadedAt || new Date().toISOString() })));
  }
  if (Array.isArray(org.bank_accounts)) setters.setBankAccounts(org.bank_accounts);
}
