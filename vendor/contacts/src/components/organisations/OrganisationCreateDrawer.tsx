import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useToast, useMediaQuery, useFormDefaults } from '@geeksman/core-ui';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';
import { useOrganisations } from '../../hooks/useOrganisations';
import { OrganisationCreateDrawerDesktop } from './OrganisationCreateDrawer.desktop';
import { OrganisationCreateDrawerMobile } from './OrganisationCreateDrawer.mobile';

interface PicklistItem {
  id: string;
  code: string;
  name: string;
  is_mandatory?: boolean;
  owner_entity?: string;
  is_system?: boolean;
}

interface OrganisationCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newOrgId: string) => void;
}

/**
 * @deprecated OrganisationCreateDrawer is deprecated.
 * Use dedicated navigation to the canonical OrganisationFormPage (`/organisations/new`) instead.
 */
export const OrganisationCreateDrawer: React.FC<OrganisationCreateDrawerProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const navigate = useNavigate();
  const { fetchPicklist, validateCode, createItem } = usePicklistMaster();
  const { createOrganisation } = useOrganisations();

  // Form Defaults & Constitution Rules hooks (Cached in IndexedDB)
  const { defaults: formDefaults } = useFormDefaults('contacts_organisation_form');
  const { defaults: constitutionRules } = useFormDefaults('contacts_constitution_rules');

  const [loading, setLoading] = useState(false);
  const [codeExists, setCodeExists] = useState(false);

  // Picklist items state
  const [groups, setGroups] = useState<PicklistItem[]>([]);
  const [industries, setIndustries] = useState<PicklistItem[]>([]);
  const [categories, setCategories] = useState<PicklistItem[]>([]);
  const [types, setTypes] = useState<PicklistItem[]>([]);
  const [businessCategories, setBusinessCategories] = useState<PicklistItem[]>([]);
  const [constitutions, setConstitutions] = useState<PicklistItem[]>([]);
  const [addressTypes, setAddressTypes] = useState<PicklistItem[]>([]);
  const [documentTypes, setDocumentTypes] = useState<PicklistItem[]>([]);

  // Master creation config (for sub-masters like group/industry inside organisation drawer)
  const [masterCreateConfig, setMasterCreateConfig] = useState<{
    isOpen: boolean;
    type: string;
    label: string;
    code: string;
    name: string;
    description: string;
    sort_order: number;
    status: string;
    onSuccess: (newId: string) => void;
  } | null>(null);
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    code: '',
    organisation_code: '',
    internal_code: '',
    auto_generate_code: true,
    name: '',
    organisation_group_id: '',
    industry_id: '',
    category_ids: [] as string[],
    organisation_type_id: '',
    business_category_id: '',
    business_category_ids: [] as string[],
    constitution_type_id: '',
    remark: '',
    status: 'ACTIVE',
    is_active: true,
    is_primary: false,
    renewal_amount: 0,
    primary_contact_name: '',
    primary_contact_email: '',
    primary_contact_phone: '',
    primary_contact_designation: '',
    logo: '',
    price_level: '',
    addresses: [
      {
        type: 'BILLING',
        address_line1: '',
        address_line2: '',
        district: '',
        city: '',
        state: '',
        postal_code: '',
        country: 'India',
        is_default: true
      }
    ] as Array<{
      type: string;
      address_line1: string;
      address_line2: string;
      district?: string;
      city: string;
      state: string;
      postal_code: string;
      country: string;
      is_default: boolean;
    }>,
    documents: [] as Array<{
      id?: string;
      name: string;
      document_type: string;
      file_id: string;
      number: string;
      file_url?: string;
    }>
  });

  const fetchPicklists = async () => {
    try {
      const [gRes, iRes, cRes, tRes, conRes, addrTypeRes, docTypeRes, bizRes] = await Promise.all([
        fetchPicklist('/contacts/organisation-groups'),
        fetchPicklist('/contacts/industries'),
        fetchPicklist('/contacts/organisation-categories'),
        fetchPicklist('/contacts/organisation-types'),
        fetchPicklist('/contacts/constitution-types'),
        fetchPicklist('/contacts/address-types', { owner_entity: 'ORGANISATION' }),
        fetchPicklist('/contacts/document-types', { owner_entity: 'ORGANISATION' }),
        fetchPicklist('/contacts/business-categories')
      ]);
      setGroups(gRes.data || []);
      setIndustries(iRes.data || []);
      setCategories(cRes.data || []);
      setTypes(tRes.data || []);
      setConstitutions(conRes.data || []);
      setAddressTypes(addrTypeRes.data || []);
      setDocumentTypes(docTypeRes.data || []);
      setBusinessCategories(bizRes.data || []);
    } catch (err) {
      console.error('Failed to load picklists:', err);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchPicklists();
      setFormData({
        code: '',
        organisation_code: '',
        internal_code: '',
        auto_generate_code: true,
        name: '',
        organisation_group_id: formDefaults?.organisation_group_id || '',
        industry_id: formDefaults?.industry_id || '',
        category_ids: formDefaults?.category_id ? [formDefaults.category_id] : [],
        organisation_type_id: formDefaults?.organisation_type_id || (types.find((t: any) => t.code === 'SUPPLIER_VENDOR' || t.name === 'Supplier/Vendor')?.id || ''),
        business_category_id: formDefaults?.business_category_id || '',
        business_category_ids: formDefaults?.business_category_id ? [formDefaults.business_category_id] : [],
        constitution_type_id: formDefaults?.constitution_type_id || '',
        remark: '',
        status: 'ACTIVE',
        is_active: true,
        is_primary: false,
        renewal_amount: 0,
        primary_contact_name: '',
        primary_contact_email: '',
        primary_contact_phone: '',
        primary_contact_designation: '',
        logo: '',
        price_level: '',
        addresses: [
          {
            type: 'BILLING',
            address_line1: '',
            address_line2: '',
            city: '',
            state: formDefaults?.default_place_of_supply || '',
            postal_code: '',
            country: 'India',
            is_default: true
          }
        ],
        documents: []
      });
      setCodeExists(false);
    }
  }, [isOpen, formDefaults]);

  // Code validation
  useEffect(() => {
    if (!formData.code || !isOpen) {
      setCodeExists(false);
      return;
    }
    const checkCode = async () => {
      try {
        const exists = await validateCode('organisation', formData.code);
        setCodeExists(exists);
      } catch (err) {
        console.error(err);
      }
    };
    const timer = setTimeout(checkCode, 300);
    return () => clearTimeout(timer);
  }, [formData.code, isOpen, validateCode]);

  // Master creation validations
  useEffect(() => {
    if (!masterCreateConfig?.isOpen || !masterCreateConfig.code) {
      setMasterCodeExists(false);
      setIsMasterValidatingCode(false);
      setHasMasterValidatedCode(false);
      return;
    }

    setIsMasterValidatingCode(true);
    setHasMasterValidatedCode(false);

    let dbType = 'organisation_group';
    const endpoint = masterCreateConfig.type;
    if (endpoint.includes('organisation-groups')) dbType = 'organisation_group';
    else if (endpoint.includes('industries')) dbType = 'industry';
    else if (endpoint.includes('business-categories')) dbType = 'business_category';
    else if (endpoint.includes('constitution-types')) dbType = 'constitution_type';
    else if (endpoint.includes('organisation-categories')) dbType = 'organisation_category';
    else if (endpoint.includes('organisation-types')) dbType = 'organisation_type';
    else if (endpoint.includes('address-types')) dbType = 'address_type';
    else if (endpoint.includes('document-types')) dbType = 'document_type';

    const checkCode = async () => {
      try {
        const exists = await validateCode(dbType, masterCreateConfig.code);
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
  }, [masterCreateConfig?.code, masterCreateConfig?.isOpen, masterCreateConfig?.type, validateCode]);

  const handleCreateMaster = async (
    type: string,
    payload: {
      code: string;
      name: string;
      description: string;
      sort_order: number;
      status: string;
      owner_entity?: string;
    }
  ) => {
    try {
      const data = await createItem(`/contacts/${type}`, payload);
      if (data) {
        await fetchPicklists();
        return data.id || data.ID;
      }
    } catch (err) {
      console.error(err);
      showToast(`Failed to create ${payload.name}`, 'error');
    }
    return null;
  };

  const triggerCreateMaster = (type: string, label: string, onSuccess: (newId: string) => void) => {
    setMasterCreateConfig({
      isOpen: true,
      type,
      label,
      code: '',
      name: '',
      description: '',
      sort_order: 1,
      status: 'ACTIVE',
      onSuccess
    });
  };

  const handleSubmitOrg = async (e: React.FormEvent) => {
    e.preventDefault();

    // Enforce Constitution Minimum Linked Contacts Validation Rule
    const selectedConstObj = constitutions.find((c: any) => c.id === formData.constitution_type_id || c.name === formData.constitution_type_id);
    const constId = selectedConstObj?.id || formData.constitution_type_id || '';
    const constCode = selectedConstObj?.code || '';
    const minRequiredContacts = (constitutionRules?.constitution_min_contacts?.[constId] !== undefined)
      ? Number(constitutionRules?.constitution_min_contacts?.[constId])
      : (constitutionRules?.constitution_min_contacts?.[constCode] !== undefined)
      ? Number(constitutionRules?.constitution_min_contacts?.[constCode])
      : 0;

    const contactCount = formData.primary_contact_name?.trim() ? 1 : 0;
    if (minRequiredContacts > 0 && contactCount < minRequiredContacts) {
      showToast(
        `${selectedConstObj?.name || 'Selected constitution'} requires at least ${minRequiredContacts} linked contact${minRequiredContacts > 1 ? 's' : ''} (currently ${contactCount} provided). Please use full registration form to attach all required contacts.`,
        'error'
      );
      return;
    }

    setLoading(true);
    try {
      const billing = formData.addresses.find((a: any) => a.type?.toUpperCase() === 'BILLING') || formData.addresses[0];
      const shipping = formData.addresses.find((a: any) => a.type?.toUpperCase() === 'SHIPPING');
      const payload = {
        ...formData,
        category_ids: formData.category_ids || [],
        business_category_ids: formData.business_category_ids && formData.business_category_ids.length > 0
          ? formData.business_category_ids
          : (formData.business_category_id ? [formData.business_category_id] : []),
        business_category_id: formData.business_category_id || (formData.business_category_ids && formData.business_category_ids[0]) || undefined,
        code: formData.auto_generate_code ? undefined : (formData.code || formData.organisation_code || undefined),
        organisation_code: formData.auto_generate_code ? undefined : (formData.organisation_code || undefined),
        auto_generate_code: formData.auto_generate_code,
        auto_create_default_contact: formDefaults?.auto_create_default_contact !== undefined && formDefaults?.auto_create_default_contact !== null && formDefaults?.auto_create_default_contact !== ''
          ? (formDefaults.auto_create_default_contact === true || formDefaults.auto_create_default_contact === 'true' || formDefaults.auto_create_default_contact === 1 || formDefaults.auto_create_default_contact === '1')
          : undefined,
        phone: formData.primary_contact_phone || undefined,
        internal_code: undefined, // Internal code is deprecated/not wanted by user
        billing_address: billing ? {
          address_line1: billing.address_line1,
          address_line2: billing.address_line2,
          district: billing.district || '',
          city: billing.city,
          state: billing.state,
          postal_code: billing.postal_code,
          country: billing.country
        } : undefined,
        shipping_address: shipping ? {
          address_line1: shipping.address_line1,
          address_line2: shipping.address_line2,
          district: shipping.district || '',
          city: shipping.city,
          state: shipping.state,
          postal_code: shipping.postal_code,
          country: shipping.country
        } : undefined,
        renewal_amount: Number(formData.renewal_amount) || 0
      };
      const data = await createOrganisation(payload);
      const newId = data?.id || data?.ID;
      if (newId) {
        showToast('Organisation registered successfully', 'success');
        onSuccess(newId);
        onClose();
        navigate(`/contacts-organisations/${newId}/360`);
      }
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to save organisation', 'error');
    } finally {
      setLoading(false);
    }
  };

  const childProps = {
    isOpen,
    onClose,
    loading,
    codeExists,
    groups,
    industries,
    categories,
    types,
    businessCategories,
    constitutions,
    addressTypes,
    documentTypes,
    formData,
    setFormData,
    masterCreateConfig,
    setMasterCreateConfig,
    masterCodeExists,
    isMasterValidatingCode,
    hasMasterValidatedCode,
    triggerCreateMaster,
    handleCreateMaster,
    handleSubmitOrg
  };

  return isDesktop ? (
    <OrganisationCreateDrawerDesktop {...childProps} />
  ) : (
    <OrganisationCreateDrawerMobile {...childProps} />
  );
};
