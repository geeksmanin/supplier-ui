import { useState, useEffect, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import * as XLSX from 'xlsx';
import { useToast, useListKeyboardShortcuts, useRefreshOnVisible } from '@geeksman/core-ui';
import { useContacts } from '../../../hooks/useContacts';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';

export interface Contact {
  id: string;
  code: string;
  display_name: string;
  legal_name: string | null;
  email: string | null;
  phone: string | null;
  mobile: string | null;
  status: string;
  notes: string | null;
  photo?: string | null;
  organisation_id?: string | null;
  organisation?: any | null;
  contact_type?: string | null;
  addresses?: any[] | null;
  documents?: any[] | null;
  phones?: Array<{
    id?: string;
    contact_id?: string;
    phone: string;
    is_primary?: boolean;
  }> | null;
  emails?: Array<{
    id?: string;
    contact_id?: string;
    email: string;
    is_primary?: boolean;
  }> | null;
  customer_profile?: {
    credit_limit: number;
    payment_terms: string | null;
    tax_exempt: boolean;
  } | null;
  supplier_profile?: {
    payment_terms: string | null;
    lead_time_days: number;
    preferred_supplier: boolean;
  } | null;
  vendor_profile?: {
    service_category: string | null;
    preferred_vendor: boolean;
    contract_start_date: string | null;
    contract_end_date: string | null;
  } | null;
  organisation_contacts?: Array<{
    id: string;
    organisation_id: string;
    contact_id: string;
    designation?: string | null;
    department?: string | null;
    is_poc?: boolean;
    is_primary?: boolean;
    organisation?: { id: string; name: string; code: string } | null;
  }> | null;
}

export const formatContactPhones = (contact: any): string => {
  if (!contact) return '';
  const rawList: string[] = [];

  if (Array.isArray(contact.phones)) {
    contact.phones.forEach((p: any) => {
      const val = typeof p === 'string' ? p : p?.phone;
      if (val) {
        rawList.push(...String(val).split(/:::|;|\n|\r/));
      }
    });
  }

  if (contact.phone) {
    rawList.push(...String(contact.phone).split(/:::|;|\n|\r/));
  }
  if (contact.mobile) {
    rawList.push(...String(contact.mobile).split(/:::|;|\n|\r/));
  }
  if (contact.phone_number) {
    rawList.push(...String(contact.phone_number).split(/:::|;|\n|\r/));
  }

  const seen = new Set<string>();
  const uniquePhones: string[] = [];

  for (const raw of rawList) {
    const clean = String(raw || '')
      .replace(/[\u200B-\u200D\uFEFF\u200E\u200F\u202A-\u202E]/g, '')
      .trim();
    if (!clean) continue;

    const digits = clean.replace(/[^0-9]/g, '');
    const key = digits.length >= 10 ? digits.slice(-10) : (digits || clean.toLowerCase());

    if (!seen.has(key)) {
      seen.add(key);
      uniquePhones.push(clean);
    }
  }

  return uniquePhones.join(', ');
};

export const formatContactEmails = (contact: any): string => {
  if (!contact) return '';
  const rawList: string[] = [];

  if (Array.isArray(contact.emails)) {
    contact.emails.forEach((e: any) => {
      const val = typeof e === 'string' ? e : e?.email;
      if (val) rawList.push(...String(val).split(/:::|;|,|\n|\r/));
    });
  }
  if (contact.email) {
    rawList.push(...String(contact.email).split(/:::|;|,|\n|\r/));
  }

  const seen = new Set<string>();
  const uniqueEmails: string[] = [];
  for (const raw of rawList) {
    const clean = String(raw || '').trim();
    if (!clean) continue;
    const key = clean.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueEmails.push(clean);
    }
  }
  return uniqueEmails.join(', ');
};

export interface ContactListProps {
  role: 'CUSTOMER' | 'SUPPLIER' | 'VENDOR' | 'EMPLOYEE';
  label: string;
  endpoint: string;
  codePrefix: string;
  contactType?: string;
}

export function useContactList({ role, label, endpoint, codePrefix, contactType }: ContactListProps) {
  const { showToast } = useToast();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useListKeyboardShortcuts({
    onCreateNew: () => handleOpenCreate()
  });

  const getWriteEndpoint = (cType: string) => {
    const type = (cType || '').toLowerCase();
    if (type === 'staff' || type === 'employee') return '/contacts/employees';
    return `/contacts/${type}s`;
  };

  const [data, setData] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentPage = Number(searchParams.get('page')) || 1;
  const pageSize = Number(searchParams.get('limit')) || 10;
  const searchVal = searchParams.get('search') || '';

  const columnFilters = useMemo(() => {
    const filters: Record<string, string> = {};
    for (const [key, value] of searchParams.entries()) {
      if (key.startsWith('col_')) {
        filters[key.substring(4)] = value;
      }
    }
    return filters;
  }, [searchParams]);

  const setCurrentPage = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('page', String(val));
      return next;
    }, { replace: true });
  };

  const setPageSize = (val: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      next.set('limit', String(val));
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setSearchVal = (val: string) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (val) next.set('search', val);
      else next.delete('search');
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const setColumnFilters = (filters: any) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      for (const key of Array.from(next.keys())) {
        if (key.startsWith('col_')) {
          next.delete(key);
        }
      }
      const resolved = typeof filters === 'function' ? filters(columnFilters) : filters;
      for (const [key, value] of Object.entries(resolved)) {
        if (value) {
          next.set(`col_${key}`, String(value));
        }
      }
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && data.length > 0) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
          setSearchParams(prev => {
            const next = new URLSearchParams(prev);
            next.delete('highlightedId');
            return next;
          }, { replace: true });
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, data, setSearchParams]);

  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Contact | null>(null);
  const [codeExists, setCodeExists] = useState(false);
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const [hasValidatedCode, setHasValidatedCode] = useState(false);

  // Document types and master creation states
  const [documentTypes, setDocumentTypes] = useState<any[]>([]);
  const [masterCreateConfig, setMasterCreateConfig] = useState<{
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
  } | null>(null);
  const [masterCodeExists, setMasterCodeExists] = useState(false);
  const [isMasterValidatingCode, setIsMasterValidatingCode] = useState(false);
  const [hasMasterValidatedCode, setHasMasterValidatedCode] = useState(false);

  // Form states
  const [formData, setFormData] = useState({
    code: '',
    display_name: '',
    legal_name: '',
    email: '',
    phone: '',
    mobile: '',
    status: 'ACTIVE',
    notes: '',
    photo: '',
    organisation_id: '',
    contact_type: '',
    addresses: [] as any[],
    documents: [] as any[],
    credit_limit: 0,
    payment_terms: 'NET30',
    tax_exempt: false,
    lead_time_days: 0,
    preferred_supplier: false,
    service_category: '',
    preferred_vendor: false,
    contract_start_date: '',
    contract_end_date: ''
  });

  const [organisations, setOrganisations] = useState<any[]>([]);
  const [contactTypes, setContactTypes] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [industries, setIndustries] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [types, setTypes] = useState<any[]>([]);
  const [constitutions, setConstitutions] = useState<any[]>([]);

  const {
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    fetchContactTypes: fetchContactTypesList,
    validateCode: validateContactCode,
  } = useContacts();

  const {
    fetchOrganisations: fetchOrgList,
    createOrganisation: createOrgRecord,
  } = useOrganisations();

  const {
    fetchPicklist,
    createItem: createMasterItem,
    validateCode: validateMasterCode,
  } = usePicklistMaster();

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchContacts(endpoint, {
        page: currentPage,
        limit: pageSize,
        search: searchVal,
        code: columnFilters['code'] || '',
        display_name: columnFilters['display_name'] || '',
        legal_name: columnFilters['legal_name'] || '',
        email: columnFilters['email'] || '',
        phone: columnFilters['phone'] || '',
        status: columnFilters['status'] || '',
        contact_type: columnFilters['contact_type'] || contactType || '',
        organisation: columnFilters['organisation'] || ''
      });
      if (res.data) {
        setData(res.data);
        setTotal(res.total);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDocumentTypes = async () => {
    try {
      const data = await fetchPicklist('document-types');
      setDocumentTypes(data || []);
    } catch (err) {
      console.error('Failed to load document types:', err);
    }
  };

  const fetchOrganisations = async () => {
    try {
      const res = await fetchOrgList({ page: 1, limit: 1000 });
      setOrganisations(res.data || []);
    } catch (err) {
      console.error('Failed to load organisations:', err);
    }
  };

  const fetchContactTypes = async () => {
    try {
      const data = await fetchContactTypesList({ status: 'ACTIVE', limit: 100 });
      setContactTypes(data || []);
    } catch (err) {
      console.error('Failed to load contact types:', err);
    }
  };

  const fetchOrgPicklists = async () => {
    try {
      const [gData, iData, cData, tData, conData] = await Promise.all([
        fetchPicklist('organisation-groups', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('industries', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('organisation-categories', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('organisation-types', { status: 'ACTIVE', limit: 100 }),
        fetchPicklist('constitution-types', { status: 'ACTIVE', limit: 100 })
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
    fetchData();
  }, [endpoint, currentPage, pageSize, searchVal, columnFilters]);

  useEffect(() => {
    fetchDocumentTypes();
    fetchOrganisations();
    fetchContactTypes();
    fetchOrgPicklists();
  }, [endpoint]);

  const handleResetAll = () => {
    setSearchParams(prev => {
      const next = new URLSearchParams();
      const limit = prev.get('limit');
      if (limit) next.set('limit', limit);
      next.set('page', '1');
      return next;
    }, { replace: true });
  };

  useRefreshOnVisible(() => {
    fetchData();
    fetchDocumentTypes();
    fetchOrganisations();
    fetchContactTypes();
    fetchOrgPicklists();
  });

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
        const type = masterCreateConfig.type === 'organisations' ? 'organisation' :
                     masterCreateConfig.type === 'contact-types' ? 'contact_type' :
                     'document_type';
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

  const handleCreateMaster = async (
    type: string,
    payload: any
  ) => {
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
          primary_contact_phone: payload.primary_contact_phone || null
        });
        createdId = created?.id || null;
      } else {
        const created = await createMasterItem(type, payload);
        createdId = created?.id || null;
      }
      if (createdId) {
        await fetchDocumentTypes();
        await fetchOrganisations();
        await fetchContactTypes();
        return createdId;
      }
    } catch (err) {
      console.error(err);
      showToast(`Failed to create ${payload.name}`, 'error');
    }
    return null;
  };

  const triggerCreateMaster = (type: string, label: string, onSuccess: (newId: string) => void, initialName = '') => {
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
      logo: type === 'organisations' ? '' : undefined,
      organisation_group_id: '',
      industry_id: '',
      organisation_category_id: '',
      organisation_type_id: '',
      constitution_type_id: '',
      primary_contact_name: '',
      primary_contact_designation: '',
      primary_contact_email: '',
      primary_contact_phone: '',
      onSuccess
    });
  };

  useEffect(() => {
    if (!formData.code) {
      setCodeExists(false);
      setIsValidatingCode(false);
      setHasValidatedCode(false);
      return;
    }

    setIsValidatingCode(true);
    setHasValidatedCode(false);

    const checkCode = async () => {
      try {
        const exists = await validateContactCode('customer', formData.code);
        const isCurrentlySelected = selectedItem && selectedItem.code.toLowerCase() === formData.code.toLowerCase();
        setCodeExists(exists && !isCurrentlySelected);
        setHasValidatedCode(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsValidatingCode(false);
      }
    };

    const timer = setTimeout(checkCode, 500);
    return () => clearTimeout(timer);
  }, [formData.code, selectedItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (codeExists) {
      showToast(`Cannot save: The code is already in use.`, 'error');
      return;
    }

    try {
      const activeContactType = formData.contact_type || contactType || (role === 'CUSTOMER' ? 'CUSTOMER' : (role === 'EMPLOYEE' ? 'STAFF' : 'VENDOR'));
      const contactPayload: any = {
        contact: {
          code: formData.code,
          display_name: formData.display_name,
          legal_name: formData.legal_name || null,
          email: formData.email || null,
          phone: formData.phone || null,
          mobile: formData.mobile || null,
          notes: formData.notes || null,
          photo: formData.photo || null,
          organisation_id: formData.organisation_id || null,
          contact_type: activeContactType,
          is_active: formData.status === 'ACTIVE',
          addresses: formData.addresses.map((addr: any) => ({
            id: addr.id || null,
            type: addr.type || 'OFFICE',
            label: addr.label || null,
            attention: addr.attention || null,
            address_line1: addr.address_line1 || null,
            address_line2: addr.address_line2 || null,
            city: addr.city || null,
            state: addr.state || null,
            postal_code: addr.postal_code || null,
            country: addr.country || null,
            is_default: !!addr.is_default
          })),
          documents: formData.documents.map((doc: any) => ({
            id: doc.id || null,
            name: doc.name || 'Document',
            document_type: doc.document_type || 'OTHER',
            file_id: doc.file_id || null,
            number: doc.number || null,
            notes: doc.notes || null
          }))
        }
      };

      if (activeContactType === 'CUSTOMER') {
        contactPayload.credit_limit = Number(formData.credit_limit) || 0;
        contactPayload.payment_terms = formData.payment_terms || null;
        contactPayload.tax_exempt = formData.tax_exempt;
      } else if (activeContactType === 'SUPPLIER') {
        contactPayload.payment_terms = formData.payment_terms || null;
        contactPayload.lead_time_days = Number(formData.lead_time_days) || 0;
        contactPayload.preferred_supplier = formData.preferred_supplier;
      } else if (activeContactType === 'VENDOR') {
        contactPayload.service_category = formData.service_category || null;
        contactPayload.preferred_vendor = formData.preferred_vendor;
        contactPayload.contract_start_date = formData.contract_start_date ? new Date(formData.contract_start_date).toISOString() : null;
        contactPayload.contract_end_date = formData.contract_end_date ? new Date(formData.contract_end_date).toISOString() : null;
      }

      const activeWriteEndpoint = getWriteEndpoint(activeContactType);
      if (selectedItem) {
        await updateContact(selectedItem.id, contactPayload, '/contacts/contacts');
      } else {
        await createContact(activeWriteEndpoint, contactPayload);
      }

      showToast(`${label} ${selectedItem ? 'updated' : 'registered'} successfully`, 'success');
      setShowModal(false);
      fetchData();
    } catch (err: any) {
      console.error(err);
      showToast(err.response?.data?.message || `Failed to save ${label.toLowerCase()}`, 'error');
    }
  };

  const handleOpenCreate = () => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.set('role', role);
    navigate(`/contacts/new?${currentParams.toString()}`);
  };

  const handleOpenEdit = (item: Contact) => {
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.set('role', role);
    navigate(`/contacts/${item.id}/edit?${currentParams.toString()}`);
  };

  const handleOpenView = (item: Contact) => {
    if (role === 'CUSTOMER') {
      navigate(`/crm/customer/${item.id}/360`);
      return;
    }
    const currentParams = new URLSearchParams(window.location.search);
    currentParams.set('role', role);
    currentParams.set('view', 'true');
    navigate(`/contacts/${item.id}/edit?${currentParams.toString()}`);
  };

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      let deleteEndpoint = endpoint;
      const isGenericEndpoint = endpoint === '/contacts' || endpoint === '/contacts/';
      if (isGenericEndpoint) {
        const item = data.find(d => d.id === confirmDeleteId);
        const cType = (item?.contact_type || '').toLowerCase();
        if (cType === 'staff' || cType === 'employee') {
          deleteEndpoint = '/contacts/employees';
        } else if (cType) {
          deleteEndpoint = `/contacts/${cType}s`;
        }
      }
      await deleteContact(confirmDeleteId, deleteEndpoint);
      showToast(`${label} deleted successfully`, 'success');
      fetchData();
    } catch (err: any) {
      console.error(err);
      showToast(`Failed to delete ${label.toLowerCase()}`, 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const [isExporting, setIsExporting] = useState(false);

  const fetchAllContacts = async (): Promise<Contact[]> => {
    const limit = total > 0 ? total : 5000;
    const activeContactType = columnFilters['contact_type'] || contactType || (role === 'CUSTOMER' ? 'CUSTOMER' : (role === 'EMPLOYEE' ? 'STAFF' : role === 'SUPPLIER' ? 'SUPPLIER' : 'VENDOR'));
    const res = await fetchContacts(endpoint, {
      page: 1,
      limit,
      search: searchVal,
      code: columnFilters['code'] || '',
      display_name: columnFilters['display_name'] || '',
      legal_name: columnFilters['legal_name'] || '',
      email: columnFilters['email'] || '',
      phone: columnFilters['phone'] || '',
      status: columnFilters['status'] || '',
      organisation: columnFilters['organisation'] || '',
      contact_type: activeContactType
    });
    return res.data || [];
  };

  const handleExportAll = async () => {
    if (isExporting) return;
    setIsExporting(true);
    showToast('Preparing export file for all contacts...', 'info');

    try {
      const allContacts = await fetchAllContacts();
      if (!allContacts || allContacts.length === 0) {
        showToast('No contacts found to export', 'info');
        return;
      }

      const rows = allContacts.map((c: any, idx: number) => {
        const mappings = c.organisation_contacts || c.organisationContacts || [];
        let orgName = '';
        if (mappings.length > 0) {
          const names = mappings.map((m: any) => m.organisation?.name || m.organisationName || '').filter(Boolean);
          if (names.length > 0) orgName = names.join(', ');
        }
        if (!orgName && c.organisation) {
          orgName = c.organisation.name || '';
        }

        const primaryAddr = (c.addresses && c.addresses.length > 0) ? c.addresses[0] : null;
        const designation = mappings[0]?.designation || c.designation_str || c.designation || '';
        const department = mappings[0]?.department || c.department || '';

        return {
          'S.No.': idx + 1,
          'Code': c.code || '',
          'Display Name': c.display_name || '',
          'Legal Name': c.legal_name || '',
          'Organisation': orgName,
          'Phone': formatContactPhones(c),
          'Email': formatContactEmails(c),
          'Contact Type': c.contact_type || role || '',
          'Status': c.status || 'ACTIVE',
          'Designation': designation,
          'Department': department,
          'Address Line 1': primaryAddr?.address_line1 || '',
          'Address Line 2': primaryAddr?.address_line2 || '',
          'City': primaryAddr?.city || '',
          'State': primaryAddr?.state || '',
          'Postal Code': primaryAddr?.postal_code || '',
          'Country': primaryAddr?.country || '',
          'Created At': c.created_at ? new Date(c.created_at).toLocaleDateString() : ''
        };
      });

      const wb = XLSX.utils.book_new();
      const ws = XLSX.utils.json_to_sheet(rows);
      XLSX.utils.book_append_sheet(wb, ws, `${label || 'Contacts'}`);

      const dateStr = new Date().toISOString().slice(0, 10);
      const filename = `Contacts_${label || role || 'Export'}_${dateStr}.xlsx`;
      XLSX.writeFile(wb, filename);

      showToast(`Exported ${rows.length} contacts successfully`, 'success');
    } catch (err: any) {
      console.error('Failed to export contacts:', err);
      showToast(err.response?.data?.message || err.message || 'Failed to export contacts', 'error');
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAllForDataTable = async (): Promise<any[]> => {
    const allContacts = await fetchAllContacts();
    return allContacts.map((c: any, idx: number) => ({
      ...c,
      sno: idx + 1,
      phone: formatContactPhones(c),
      email: formatContactEmails(c)
    }));
  };

  const viewProps = {
    role,
    label,
    endpoint,
    codePrefix,
    contactType,
    data,
    total,
    loading,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchVal,
    setSearchVal,
    onRefresh: fetchData,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleDelete,
    handleExportAll,
    onExportAll: handleExportAllForDataTable,
    isExporting,
    showModal,
    setShowModal,
    selectedItem,
    formData,
    setFormData,
    codeExists,
    isValidatingCode,
    hasValidatedCode,
    isViewOnly,
    handleSubmit,
    columnFilters,
    setColumnFilters,
    onResetAll: handleResetAll,
    documentTypes,
    triggerCreateMaster,
    organisations,
    contactTypes,
    isOrgDrawerOpen: false,
    isMasterDrawerOpen: !!masterCreateConfig?.isOpen
  };

  const itemToDelete = data.find(d => d.id === confirmDeleteId);

  const drawerProps = {
    confirmDeleteId,
    itemToDelete,
    label,
    handleConfirmDelete,
    setConfirmDeleteId,
    masterCreateConfig,
    setMasterCreateConfig,
    masterCodeExists,
    isMasterValidatingCode,
    hasMasterValidatedCode,
    showToast,
    handleCreateMaster,
    groups,
    industries,
    categories,
    types,
    constitutions,
  };

  return {
    viewProps,
    drawerProps,
  };
}

