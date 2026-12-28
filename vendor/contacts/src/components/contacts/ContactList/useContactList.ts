import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  useToast,
  useListKeyboardShortcuts,
  useRefreshOnVisible,
  resolveMediaUrl,
  uploadMediaFile,
} from '@geeksman/core-ui';
import { useContacts } from '../../../hooks/useContacts';
import { useOrganisations } from '../../../hooks/useOrganisations';
import { usePicklistMaster } from '../../../hooks/usePicklistMaster';
import { buildPortalPersonTarget, PortalLoginTarget } from '../../../utils/portalCredentials';
import {
  Contact,
  ContactListProps,
  INITIAL_CONTACT_FORM_DATA,
  formatContactPhones,
  formatContactEmails,
  buildContactWritePayload,
  exportContactsWorkbook,
} from './contactListHelpers';
import { useContactMasterModal } from './useContactMasterModal';
import { useContactListQuery } from './useContactListQuery';

export * from './contactListHelpers';

export function useContactList({ role, label, endpoint, codePrefix, contactType }: ContactListProps) {
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [data, setData] = useState<Contact[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedPortalPerson, setSelectedPortalPerson] = useState<PortalLoginTarget | null>(null);
  const [showAutoLinkModal, setShowAutoLinkModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Contact | null>(null);
  const [codeExists, setCodeExists] = useState(false);
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const [hasValidatedCode, setHasValidatedCode] = useState(false);
  const [documentTypes, setDocumentTypes] = useState<any[]>([]);
  const [formData, setFormData] = useState(INITIAL_CONTACT_FORM_DATA);
  const [organisations, setOrganisations] = useState<any[]>([]);
  const [contactTypes, setContactTypes] = useState<any[]>([]);

  const {
    fetchContacts,
    createContact,
    updateContact,
    deleteContact,
    updateCredentials,
    fetchContactTypes: fetchContactTypesList,
    validateCode: validateContactCode,
  } = useContacts();

  const { fetchOrganisations: fetchOrgList } = useOrganisations();
  const { fetchPicklist } = usePicklistMaster();

  const query = useContactListQuery(data, fetchContacts, endpoint, role, contactType, total);

  useListKeyboardShortcuts({
    onCreateNew: () => handleOpenCreate(),
  });

  const getWriteEndpoint = (cType: string) => {
    const type = (cType || '').toLowerCase();
    if (type === 'staff' || type === 'employee') return '/contacts/employees';
    return `/contacts/${type}s`;
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await fetchContacts(endpoint, {
        page: query.currentPage,
        limit: query.pageSize,
        search: query.searchVal,
        code: query.columnFilters['code'] || '',
        display_name: query.columnFilters['display_name'] || '',
        legal_name: query.columnFilters['legal_name'] || '',
        email: query.columnFilters['email'] || '',
        phone: query.columnFilters['phone'] || '',
        status: query.columnFilters['status'] || '',
        contact_type: query.columnFilters['contact_type'] || contactType || '',
        organisation: query.columnFilters['organisation'] || '',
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

  const fetchPicklists = async () => {
    try {
      const [docs, orgs, cTypes] = await Promise.all([
        fetchPicklist('document-types'),
        fetchOrgList({ page: 1, limit: 1000 }),
        fetchContactTypesList({ status: 'ACTIVE', limit: 100 }),
      ]);
      setDocumentTypes(docs || []);
      setOrganisations(orgs.data || []);
      setContactTypes(cTypes || []);
    } catch (err) {
      console.error('Failed to load contact picklists:', err);
    }
  };

  const masterModal = useContactMasterModal(showToast, fetchPicklists);

  useEffect(() => {
    fetchData();
  }, [endpoint, query.currentPage, query.pageSize, query.searchVal, query.columnFilters]);

  useEffect(() => {
    fetchPicklists();
    masterModal.fetchOrgPicklists();
  }, [endpoint]);

  useRefreshOnVisible(() => {
    fetchData();
    fetchPicklists();
    masterModal.fetchOrgPicklists();
  });

  useEffect(() => {
    if (!formData.code) {
      setCodeExists(false);
      setIsValidatingCode(false);
      setHasValidatedCode(false);
      return;
    }
    setIsValidatingCode(true);
    setHasValidatedCode(false);
    const timer = setTimeout(async () => {
      try {
        const exists = await validateContactCode('customer', formData.code);
        const isCurrent = selectedItem && selectedItem.code.toLowerCase() === formData.code.toLowerCase();
        setCodeExists(exists && !isCurrent);
        setHasValidatedCode(true);
      } catch (err) {
        console.error(err);
      } finally {
        setIsValidatingCode(false);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [formData.code, selectedItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (codeExists) {
      showToast('Cannot save: The code is already in use.', 'error');
      return;
    }
    try {
      const activeType =
        formData.contact_type || contactType || (role === 'CUSTOMER' ? 'CUSTOMER' : role === 'EMPLOYEE' ? 'STAFF' : 'VENDOR');
      const payload = buildContactWritePayload(formData, activeType);
      if (selectedItem) {
        await updateContact(selectedItem.id, payload, '/contacts/contacts');
      } else {
        await createContact(getWriteEndpoint(activeType), payload);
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
    const params = new URLSearchParams(window.location.search);
    params.set('role', role);
    navigate(`/contacts/new?${params.toString()}`);
  };

  const handleOpenEdit = (item: Contact) => {
    const params = new URLSearchParams(window.location.search);
    params.set('role', role);
    navigate(`/contacts/${item.id}/edit?${params.toString()}`);
  };

  const handleOpenView = (item: Contact) => {
    if (
      role === 'CUSTOMER' ||
      String(item.contact_type || '').toUpperCase() === 'CUSTOMER' ||
      Boolean(item.customer_profile)
    ) {
      navigate(`/crm/customer/${item.id}/360`);
      return;
    }
    const params = new URLSearchParams(window.location.search);
    params.set('role', role);
    params.set('view', 'true');
    navigate(`/contacts/${item.id}/edit?${params.toString()}`);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      let deleteEndpoint = endpoint;
      if (endpoint === '/contacts' || endpoint === '/contacts/') {
        const item = data.find((d) => d.id === confirmDeleteId);
        const cType = (item?.contact_type || '').toLowerCase();
        deleteEndpoint = cType === 'staff' || cType === 'employee' ? '/contacts/employees' : cType ? `/contacts/${cType}s` : endpoint;
      }
      await deleteContact(confirmDeleteId, deleteEndpoint);
      showToast(`${label} deleted successfully`, 'success');
      fetchData();
    } catch {
      showToast(`Failed to delete ${label.toLowerCase()}`, 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };

  const handleExportAll = async () => {
    if (query.isExporting) return;
    query.setIsExporting(true);
    try {
      const allContacts = await query.fetchAllContacts();
      if (allContacts.length === 0) {
        showToast('No records to export', 'info');
        return;
      }
      const count = exportContactsWorkbook(allContacts, label, role);
      showToast(`Exported ${count} contacts successfully`, 'success');
    } catch (err: any) {
      showToast(err.response?.data?.message || err.message || 'Failed to export contacts', 'error');
    } finally {
      query.setIsExporting(false);
    }
  };

  const handleExportAllForDataTable = async (): Promise<any[]> => {
    const allContacts = await query.fetchAllContacts();
    return allContacts.map((c: any, idx: number) => ({
      ...c,
      sno: idx + 1,
      phone: formatContactPhones(c),
      email: formatContactEmails(c),
    }));
  };

  const handleUploadPhoto = (file: File) => {
    void (async () => {
      try {
        const url = await uploadMediaFile(file, 'general');
        if (url) setFormData((prev) => ({ ...prev, photo: url }));
      } catch {
        showToast('Failed to upload photo', 'error');
      }
    })();
  };

  const handleUploadDocumentFile = (idx: number, file: File) => {
    void (async () => {
      try {
        const url = await uploadMediaFile(file, 'general');
        if (url) {
          setFormData((prev) => {
            const updated = [...(prev.documents || [])];
            updated[idx] = { ...updated[idx], file_id: url, name: file.name, file_url: url };
            return { ...prev, documents: updated };
          });
        }
      } catch {
        showToast('Failed to upload document', 'error');
      }
    })();
  };

  return {
    viewProps: {
      role,
      label,
      endpoint,
      codePrefix,
      contactType,
      data,
      total,
      loading,
      currentPage: query.currentPage,
      setCurrentPage: query.setCurrentPage,
      pageSize: query.pageSize,
      setPageSize: query.setPageSize,
      searchVal: query.searchVal,
      setSearchVal: query.setSearchVal,
      onRefresh: fetchData,
      handleOpenCreate,
      handleOpenEdit,
      handleOpenView,
      handleDelete: (id: string) => setConfirmDeleteId(id),
      handleExportAll,
      onExportAll: handleExportAllForDataTable,
      isExporting: query.isExporting,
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
      columnFilters: query.columnFilters,
      setColumnFilters: query.setColumnFilters,
      onResetAll: query.handleResetAll,
      documentTypes,
      triggerCreateMaster: masterModal.triggerCreateMaster,
      organisations,
      contactTypes,
      isOrgDrawerOpen: false,
      isMasterDrawerOpen: !!masterModal.masterCreateConfig?.isOpen,
      showAutoLinkModal,
      setShowAutoLinkModal,
      onOpenPortalLogin: (row: Contact) => setSelectedPortalPerson(buildPortalPersonTarget(row, row.display_name)),
      onNavigateImport: () => {
        if (typeof window !== 'undefined') window.location.hash = '#/contacts/import';
        try {
          navigate('/contacts/import');
        } catch {
          // ignore outside Router
        }
      },
      onUploadPhoto: handleUploadPhoto,
      onUploadDocumentFile: handleUploadDocumentFile,
      resolveDocumentUrl: (doc: any) => resolveMediaUrl(doc?.file_url || doc?.file_id || ''),
      onSelectMasterContactType: (newId: string) => {
        void (async () => {
          const list = await fetchPicklist('contact-types');
          const found = list.find((item: any) => item.id === newId);
          if (found) setFormData((prev) => ({ ...prev, contact_type: found.code }));
        })();
      },
      onSelectMasterDocType: (idx: number, newId: string) => {
        void (async () => {
          const list = await fetchPicklist('document-types');
          const found = list.find((d: any) => d.id === newId);
          if (found) {
            setFormData((prev) => {
              const updated = [...(prev.documents || [])];
              updated[idx] = { ...updated[idx], document_type: found.name, name: found.name };
              return { ...prev, documents: updated };
            });
          }
        })();
      },
    },
    drawerProps: {
      confirmDeleteId,
      itemToDelete: data.find((d) => d.id === confirmDeleteId),
      label,
      handleConfirmDelete,
      setConfirmDeleteId,
      masterCreateConfig: masterModal.masterCreateConfig,
      setMasterCreateConfig: masterModal.setMasterCreateConfig,
      masterCodeExists: masterModal.masterCodeExists,
      isMasterValidatingCode: masterModal.isMasterValidatingCode,
      hasMasterValidatedCode: masterModal.hasMasterValidatedCode,
      showToast,
      handleCreateMaster: masterModal.handleCreateMaster,
      groups: masterModal.groups,
      industries: masterModal.industries,
      categories: masterModal.categories,
      types: masterModal.types,
      constitutions: masterModal.constitutions,
    },
    portalModalProps: {
      person: selectedPortalPerson,
      onClose: () => setSelectedPortalPerson(null),
      onSaveCredentials: async (personId: string, payload: { email?: string; phone?: string; password: string }) => {
        await updateCredentials(personId, payload);
        showToast('Credentials updated successfully!', 'success');
        fetchData();
      },
    },
  };
}
