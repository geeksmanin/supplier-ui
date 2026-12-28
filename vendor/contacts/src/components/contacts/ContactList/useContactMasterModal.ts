import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';

export interface MasterCreateConfig {
  isOpen: boolean;
  type: string;
  label: string;
  code: string;
  name: string;
  description: string;
  sort_order: number;
  status: string;
  organisation_code?: string;
  internal_code?: string;
  logo?: string;
  organisation_group_id?: string;
  industry_id?: string;
  organisation_category_id?: string;
  organisation_type_id?: string;
  constitution_type_id?: string;
  primary_contact_name?: string;
  primary_contact_designation?: string;
  primary_contact_email?: string;
  primary_contact_phone?: string;
  onSuccess: (newId: string) => void;
}

export function useContactMasterModal(
  showToast: (msg: string, type: 'success' | 'error' | 'info') => void,
  onMasterCreated: () => Promise<void>
) {
  const navigate = useNavigate();
  const { createOrganisation: createOrgRecord } = useOrganisations();
  const { fetchPicklist, createItem: createMasterItem, validateCode: validateMasterCode } = usePicklistMaster();

  const [masterCreateConfig, setMasterCreateConfig] = useState<MasterCreateConfig | null>(null);
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);

  const [groups, setGroups] = useState<any[]>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [constitutions, setConstitutions] = useState<any[]>([]);

  const fetchOrgPicklists = async () => {
    try {
      const [gData, iData, cData, tData, conData] = await Promise.all([
        fetchPicklist('organisation-groups', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('industries', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('organisation-categories', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('organisation-types', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('constitution-types', { status: 'ACTIVE', limit: 100 }),
      ]);
      setGroups(gData || []);
      setIndustries(iData || []);
      setCategories(cData || []);
      setTypes(tData || []);
      setConstitutions(conData || []);
    } catch (err) {
      console.error('Failed to load org picklists:', err);
    }
  };

  useEffect(() => {
    if (!masterCreateConfig?.code) {
      setMasterCodeExists(false);
      setIsMasterValidatingCode(false);
      setHasMasterValidatedCode(false);
      return;
    }

    setIsMasterValidatingCode(true);
    setHasMasterValidatedCode(false);

    const checkCode = async () => {
      try {
        const type =
          masterCreateConfig.type === 'organisations'
            ? 'organisation'
            : masterCreateConfig.type === 'contact-types'
              ? 'contact_type'
              : 'document_type';
        const exists = await validateMasterCode(type, masterCreateConfig.code);
        setMasterCodeExists(exists);
        setHasMasterValidatedCode(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsMasterValidatingCode(false);
      }
    };

    const timer = setTimeout(checkCode, 500);
    return () => clearTimeout(timer);
  }, [masterCreateConfig?.code]);

  const handleCreateMaster = async (type: string, payload: any) => {
    try {
      let createdId: string | null = null;
      if (type === 'organisations') {
        const created = await createOrgRecord({
          code: payload.code,
          name: payload.name,
          organisation_code: payload.organisation_code || payload.code,
          internal_code: payload.internal_code || payload.code,
          remark: payload.description,
          status: payload.status,
          logo: payload.logo || '',
          organisation_group_id: payload.organisation_group_id || null,
          industry_id: payload.industry_id || null,
          organisation_category_id: payload.organisation_category_id || null,
          organisation_type_id: payload.organisation_type_id || null,
          constitution_type_id: payload.constitution_type_id || null,
          primary_contact_name: payload.primary_contact_name || null,
          primary_contact_designation: payload.primary_contact_designation || null,
          primary_contact_email: payload.primary_contact_email || null,
          primary_contact_phone: payload.primary_contact_phone || null,
        });
        createdId = created?.id || null;
      } else {
        const created = await createMasterItem(type, payload);
        createdId = created?.id || null;
      }
      if (createdId) {
        await onMasterCreated();
        return createdId;
      }
    } catch (err) {
      console.error(err);
      showToast(`Failed to create ${payload.name}`, 'error');
    }
    return null;
  };

  const triggerCreateMaster = (
    type: string,
    label: string,
    onSuccess: (newId: string) => void,
    initialName = ''
  ) => {
    if (type === 'organisations') {
      navigate('/organisations/new');
      return;
    }

    setMasterCreateConfig({
      isOpen: true,
      type,
      label,
      code: '',
      name: initialName,
      description: '',
      sort_order: 1,
      status: 'ACTIVE',
      organisation_code: undefined,
      internal_code: undefined,
      logo: undefined,
      organisation_group_id: '',
      industry_id: '',
      organisation_category_id: '',
      organisation_type_id: '',
      constitution_type_id: '',
      primary_contact_name: '',
      primary_contact_designation: '',
      primary_contact_email: '',
      primary_contact_phone: '',
      onSuccess,
    });
  };

  return {
    masterCreateConfig,
    setMasterCreateConfig,
    masterCodeExists,
    isMasterValidatingCode,
    hasMasterValidatedCode,
    groups,
    industries,
    categories,
    types,
    constitutions,
    fetchOrgPicklists,
    handleCreateMaster,
    triggerCreateMaster,
  };
}
