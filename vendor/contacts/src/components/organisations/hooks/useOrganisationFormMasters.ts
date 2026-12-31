import { useState, useCallback, useEffect } from 'react';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { organisationService } from '../services/organisationService';

interface UseOrganisationFormMastersArgs {
  id?: string;
  code: string;
  fixedType?: string;
  parentFilterMode: 'exclude_branches' | 'branches_only' | 'all';
}

export function useOrganisationFormMasters({
  id,
  code,
  fixedType,
  parentFilterMode,
}: UseOrganisationFormMastersArgs) {
  const { fetchPicklist } = usePicklistMaster();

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
    { value: 'Primary', label: 'Primary (Self / Independent Entity)' },
  ]);
  const [addressTypeOptions, setAddressTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [documentTypeOptions, setDocumentTypeOptions] = useState<Array<{ value: string; label: string }>>([]);
  const [existingContactsOptions, setExistingContactsOptions] = useState<
    Array<{ value: string; label: string; phone?: string; email?: string }>
  >([]);

  const fetchMasters = useCallback(async () => {
    try {
      const orgParams: Record<string, any> = { limit: 200, status: 'ACTIVE' };
      if (fixedType !== 'BRANCH' && parentFilterMode !== 'branches_only') {
        orgParams.is_root = true;
      }

      const [grps, inds, cats, typs, cnts, orgs, addrTyps, docTyps, consts, bizCats] = await Promise.all([
        fetchPicklist('organisation-groups').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('industries').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('organisation-categories').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('organisation-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('picklist').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        organisationService.fetchOrganisations(orgParams).then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('address-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('document-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('constitution-types').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
        fetchPicklist('business-categories').then((data: any) => ({ data: { data } })).catch(() => ({ data: { data: [] } })),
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

      setAddressTypeOptions(
        (addrTyps.data?.data || addrTyps.data || []).map((a: any) => ({
          value: a.name || a.title || a.type,
          label: a.name || a.title || a.type,
        }))
      );
      setDocumentTypeOptions(
        (docTyps.data?.data || docTyps.data || []).map((d: any) => ({
          value: d.name || d.title || d.type,
          label: d.name || d.title || d.type,
        }))
      );

      if (cnts.data?.data && Array.isArray(cnts.data.data)) {
        setExistingContactsOptions(
          cnts.data.data.map((c: any) => ({
            value: c.display_name || c.name || `Contact #${c.id}`,
            label: `${c.display_name || c.name} (${c.mobile || c.email || 'No contact info'})`,
            phone: c.mobile || c.phone || '',
            email: c.email || '',
          }))
        );
      }

      if (orgs.data?.data && Array.isArray(orgs.data.data)) {
        const uniqueMap = new Map<string, { value: string; label: string }>();
        uniqueMap.set('Primary', { value: 'Primary', label: 'Primary (Self / Independent Entity)' });
        orgs.data.data.forEach((o: any) => {
          if (id && (o.id === id || o.code === code)) return;
          if (o.name && !uniqueMap.has(o.name)) {
            uniqueMap.set(o.name, { value: o.name, label: `${o.name} (${o.code || 'Primary'})` });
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
        businessCategories: bizCats.data?.data || [],
      };
    } catch {
      return { groups: [], industries: [], categories: [], types: [], businessCategories: [] };
    }
  }, [parentFilterMode, id, code, fixedType, fetchPicklist]);

  useEffect(() => {
    fetchMasters();
  }, [fetchMasters]);

  return {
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
    fetchMasters,
  };
}
