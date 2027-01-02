import React, { useState, useEffect, useCallback } from 'react';
import { useMediaQuery, useToast, ConfirmModal } from '@geeksman/core-ui';
import { loadDynamicContactTypes } from '../../register';
import { invalidateContactDesignationsCache } from '../../hooks/useContactDesignations';
import { PicklistManagerDesktop } from './PicklistManager.desktop';
import { PicklistManagerMobile } from './PicklistManager.mobile';
import { usePicklistMaster } from '../../hooks/usePicklistMaster';

interface MasterItem {
  id: string;
  code: string;
  name: string;
  description: string;
  status: string;
  sort_order: number;
}

interface GenericPicklistProps {
  label: string;
  endpoint: string;
}

export const GenericPicklistManager: React.FC<GenericPicklistProps> = ({ label, endpoint }) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const { fetchPicklist, validateCode, createItem, updateItem, deleteItem } = usePicklistMaster();
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [data, setData] = useState<MasterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<MasterItem | null>(null);
  const [codeExists, setCodeExists] = useState(false);
  const [isViewOnly, setIsViewOnly] = useState(false);
  const [isValidatingCode, setIsValidatingCode] = useState(false);
  const [hasValidatedCode, setHasValidatedCode] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({ status: 'ACTIVE' });
  const [total, setTotal] = useState(0);

  const [formData, setFormData] = useState({
    code: '',
    auto_generate_code: true,
    name: '',
    description: '',
    status: 'ACTIVE',
    sort_order: 1,
    owner_entity: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res: any = await fetchPicklist(endpoint, {
        page: currentPage,
        limit: pageSize,
        search: searchVal,
        status: columnFilters['status'] !== undefined ? columnFilters['status'] : 'ACTIVE',
        code: columnFilters['code'] || '',
        name: columnFilters['name'] || '',
        description: columnFilters['description'] || '',
        owner_entity: columnFilters['owner_entity'] || ''
      });
      const items = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.items)
        ? res.items
        : [];
      const totalCount =
        res?.total ??
        (res?.pagination?.total_results ??
          res?.pagination?.totalResults ??
          items.length);
      setData(items);
      setTotal(totalCount);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [endpoint, currentPage, pageSize, searchVal, columnFilters, fetchPicklist]);

  const handleExportAll = useCallback(async () => {
    const all: MasterItem[] = [];
    let page = 1;
    const lim = 200;
    while (all.length < 50000) {
      const res: any = await fetchPicklist(endpoint, {
        page,
        limit: lim,
        search: searchVal,
        status: columnFilters['status'] !== undefined ? columnFilters['status'] : 'ACTIVE',
        code: columnFilters['code'] || '',
        name: columnFilters['name'] || '',
        description: columnFilters['description'] || '',
        owner_entity: columnFilters['owner_entity'] || ''
      });
      const items = Array.isArray(res)
        ? res
        : Array.isArray(res?.data)
        ? res.data
        : Array.isArray(res?.items)
        ? res.items
        : [];
      if (items.length === 0) break;
      all.push(...items);
      const totalCount = res?.total ?? res?.pagination?.total_results ?? res?.pagination?.totalResults;
      if (totalCount !== undefined) {
        if (all.length >= totalCount) break;
      } else if (items.length < lim) {
        break;
      }
      page++;
    }
    return all;
  }, [endpoint, searchVal, columnFilters, fetchPicklist]);

  useEffect(() => {
    fetchData();
  }, [endpoint, currentPage, pageSize, searchVal, columnFilters]);

  // Monitor code validation changes in real-time when manual code is entered
  useEffect(() => {
    if (formData.auto_generate_code || !formData.code) {
      setCodeExists(false);
      setIsValidatingCode(false);
      setHasValidatedCode(false);
      return;
    }

    setIsValidatingCode(true);
    setHasValidatedCode(false);

    let dbType = 'organisation_group';
    if (endpoint.includes('organisation-groups')) dbType = 'organisation_group';
    else if (endpoint.includes('industries')) dbType = 'industry';
    else if (endpoint.includes('business-categories')) dbType = 'business_category';
    else if (endpoint.includes('constitution-types')) dbType = 'constitution_type';
    else if (endpoint.includes('organisation-categories')) dbType = 'organisation_category';
    else if (endpoint.includes('organisation-types')) dbType = 'organisation_type';
    else if (endpoint.includes('address-types')) dbType = 'address_type';
    else if (endpoint.includes('document-types')) dbType = 'document_type';
    else if (endpoint.includes('contact-types')) dbType = 'contact_type';
    else if (endpoint.includes('contact-designations')) dbType = 'contact_designation';

    const timer = setTimeout(async () => {
      try {
        const exists = await validateCode(dbType, formData.code);
        const isSelf = selectedItem && selectedItem.code === formData.code;
        setCodeExists(exists && !isSelf);
      } catch (err) {
        console.error(err);
      } finally {
        setIsValidatingCode(false);
        setHasValidatedCode(true);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [formData.code, formData.auto_generate_code, selectedItem, endpoint, validateCode]);

  const handleOpenCreate = () => {
    // Default sort order is max existing sort order + 1
    const maxSortOrder = data.reduce((max, item) => (item.sort_order > max ? item.sort_order : max), 0);

    setFormData({
      code: '',
      auto_generate_code: true,
      name: '',
      description: '',
      status: 'ACTIVE',
      sort_order: maxSortOrder + 1,
      owner_entity: ''
    });
    setSelectedItem(null);
    setCodeExists(false);
    setIsViewOnly(false);
    setShowModal(true);
  };

  const handleOpenEdit = (item: MasterItem) => {
    setSelectedItem(item);
    setFormData({
      code: item.code,
      auto_generate_code: false,
      name: item.name,
      description: item.description || '',
      status: item.status || 'ACTIVE',
      sort_order: item.sort_order || 1,
      owner_entity: (item as any).owner_entity || ''
    });
    setCodeExists(false);
    setIsViewOnly(false);
    setShowModal(true);
  };

  const handleOpenView = (item: MasterItem) => {
    setSelectedItem(item);
    setFormData({
      code: item.code,
      auto_generate_code: false,
      name: item.name,
      description: item.description || '',
      status: item.status || 'ACTIVE',
      sort_order: item.sort_order || 1,
      owner_entity: (item as any).owner_entity || ''
    });
    setCodeExists(false);
    setIsViewOnly(true);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.auto_generate_code && codeExists) {
      showToast('Cannot save: The code is already in use.', 'error');
      return;
    }
    try {
      const payload = {
        ...formData,
        code: formData.auto_generate_code ? '' : formData.code.trim(),
        sort_order: Number(formData.sort_order)
      };
      if (selectedItem) {
        await updateItem(endpoint, selectedItem.id, payload);
        showToast('Item updated successfully', 'success');
      } else {
        await createItem(endpoint, payload);
        showToast('Item created successfully', 'success');
      }
      setShowModal(false);
      fetchData();
      if (endpoint.includes('contact-types')) {
        loadDynamicContactTypes(true);
      }
      if (endpoint.includes('contact-designations')) {
        invalidateContactDesignationsCache();
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to save picklist item', 'error');
    }
  };

  const handleDelete = (id: string) => {
    setConfirmDeleteId(id);
  };

  const handleConfirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await deleteItem(endpoint, confirmDeleteId);
      showToast('Item deleted successfully', 'success');
      fetchData();
      if (endpoint.includes('contact-types')) {
        loadDynamicContactTypes(true);
      }
      if (endpoint.includes('contact-designations')) {
        invalidateContactDesignationsCache();
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete picklist item', 'error');
    } finally {
      setConfirmDeleteId(null);
    }
  };


  const selectedType = { label, endpoint };
  const MASTER_TYPES = [selectedType];
  const setSelectedType = () => {};

  const props = {
    selectedType,
    MASTER_TYPES,
    setSelectedType,
    data,
    loading,
    showModal,
    setShowModal,
    selectedItem,
    formData,
    setFormData,
    handleOpenCreate,
    handleOpenEdit,
    handleOpenView,
    handleDelete,
    handleSubmit,
    fetchData,
    codeExists,
    isValidatingCode,
    hasValidatedCode,
    isViewOnly,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchVal,
    setSearchVal,
    columnFilters,
    setColumnFilters,
    total,
    onExportAll: handleExportAll
  };

  const itemToDelete = data.find(d => d.id === confirmDeleteId);

  return (
    <>
      {isDesktop ? (
        <PicklistManagerDesktop {...props} />
      ) : (
        <PicklistManagerMobile {...props} />
      )}
      <ConfirmModal
        isOpen={confirmDeleteId !== null}
        title="Delete Confirmation"
        message={`Are you sure you want to delete the ${label.toLowerCase()} "${itemToDelete?.name || ''}" (${itemToDelete?.code || ''})?`}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
        confirmText="Delete"
        variant="danger"
      />
    </>
  );
};
