import React, { useState, useEffect, useCallback } from 'react';
import { apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
import {
  fetchCatalogueHsnMasters,
} from './useCatalogueMasterApi';
import { createCatalogueHsnMaster } from './useHSNReference';
import { invalidateHSNCache } from './useHsnTaxResolver';
import type {
  ChapterSummary,
  HSNFormData,
  HSNItem,
  HSNListViewProps,
  HSNReferenceItem,
} from '../components/HSNList/HSNList.types';

export function useHSNList(): HSNListViewProps {
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'national' | 'tenant'>('national');
  const [directoryList, setDirectoryList] = useState<HSNReferenceItem[]>([]);
  const [directoryLoading, setDirectoryLoading] = useState(false);
  const [directorySearch, setDirectorySearch] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<string>('');
  const [chaptersList, setChaptersList] = useState<ChapterSummary[]>([]);
  const [directoryPage, setDirectoryPage] = useState(1);
  const [directoryPageSize, setDirectoryPageSize] = useState(25);
  const [directoryTotal, setDirectoryTotal] = useState(0);
  const [directoryColumnFilters, setDirectoryColumnFilters] = useState<Record<string, string>>({});
  const [tenantHsnList, setTenantHsnList] = useState<HSNItem[]>([]);
  const [tenantLoading, setTenantLoading] = useState(false);
  const [tenantSearch, setTenantSearch] = useState('');
  const [tenantPage, setTenantPage] = useState(1);
  const [tenantPageSize, setTenantPageSize] = useState(10);
  const [tenantTotal, setTenantTotal] = useState(0);
  const [tenantColumnFilters, setTenantColumnFilters] = useState<Record<string, string>>({});

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHSN, setEditingHSN] = useState<HSNItem | null>(null);
  const [formData, setFormData] = useState<HSNFormData>({ code: '', description: '', gst_rate: 18 });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [hsnToDelete, setHsnToDelete] = useState<number | string | null>(null);

  const fetchChapters = useCallback(async () => {
    try {
      const res = await apiClient.get('/catalogue/hsn-reference/chapters');
      if (res.data?.data) setChaptersList(res.data.data);
    } catch (err) {
      console.error('Failed to fetch HSN chapters:', err);
    }
  }, []);

  const fetchDirectory = useCallback(async () => {
    setDirectoryLoading(true);
    try {
      const params: Record<string, any> = { page: directoryPage, limit: directoryPageSize };
      const rawSearch = [directorySearch, directoryColumnFilters.hsn, directoryColumnFilters.description]
        .filter(Boolean).join(' ').trim();
      if (rawSearch) params.q = rawSearch;
      const chap = directoryColumnFilters.chapter || selectedChapter;
      if (chap) params.chapter = Number(chap);
      const res = await apiClient.get('/catalogue/hsn-reference/search', { params });
      if (res.data?.data) {
        setDirectoryList(res.data.data.records || []);
        setDirectoryTotal(res.data.data.total || 0);
      }
    } catch (err) {
      console.error('Failed to search national HSN directory:', err);
      showToast('Failed to load National HSN directory', 'error');
    } finally {
      setDirectoryLoading(false);
    }
  }, [directoryPage, directoryPageSize, directorySearch, selectedChapter, directoryColumnFilters, showToast]);

  const fetchTenantHSN = useCallback(async () => {
    setTenantLoading(true);
    try {
      const res = await fetchCatalogueHsnMasters({ page: tenantPage, limit: tenantPageSize, search: tenantSearch });
      if (res.data?.data) {
        setTenantHsnList(res.data.data);
        setTenantTotal(res.data.pagination_data?.total_results || res.data.data.length);
      }
    } catch (err) {
      console.error('Failed to fetch tenant HSN masters:', err);
    } finally {
      setTenantLoading(false);
    }
  }, [tenantPage, tenantPageSize, tenantSearch]);

  useEffect(() => {
    fetchChapters();
    fetchTenantHSN();
  }, [fetchChapters, fetchTenantHSN]);
  useEffect(() => {
    if (activeTab === 'national') fetchDirectory();
    else fetchTenantHSN();
  }, [activeTab, fetchDirectory, fetchTenantHSN]);

  useRefreshOnVisible(() => {
    if (activeTab === 'national') fetchDirectory();
    else fetchTenantHSN();
  });

  const handleOpenCreate = () => {
    setEditingHSN(null);
    setFormData({ code: '', description: '', gst_rate: 18 });
    setIsModalOpen(true);
  };

  const handleBookmarkFromDirectory = (refItem: HSNReferenceItem) => {
    setEditingHSN(null);
    setFormData({ code: refItem.hsn, description: refItem.description, gst_rate: refItem.igst ?? 18 });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (hsn: HSNItem) => {
    setEditingHSN(hsn);
    let gstRate = 18;
    try {
      const rules = typeof hsn.tax_rules === 'string' ? JSON.parse(hsn.tax_rules) : (hsn.tax_rules || []);
      const igst = rules.find((r: any) => r.tax_type === 'IGST');
      if (igst) gstRate = igst.rate;
      else {
        const cgst = rules.find((r: any) => r.tax_type === 'CGST');
        const sgst = rules.find((r: any) => r.tax_type === 'SGST');
        if (cgst && sgst) gstRate = cgst.rate + sgst.rate;
      }
    } catch {}
    setFormData({ code: hsn.code, description: hsn.description || '', gst_rate: gstRate });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number | string) => {
    setHsnToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!hsnToDelete) return;
    try {
      await apiClient.delete(`/catalogue/hsn-masters/${hsnToDelete}`);
      invalidateHSNCache();
      showToast('HSN Master deleted successfully', 'success');
      setDeleteModalOpen(false);
      setHsnToDelete(null);
      fetchTenantHSN();
      fetchDirectory();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete HSN Master', 'error');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const halfRate = formData.gst_rate / 2;
      const payload = {
        code: formData.code,
        description: formData.description,
        tax_rules: [
          { tax_type: 'IGST', rate: formData.gst_rate },
          { tax_type: 'CGST', rate: halfRate },
          { tax_type: 'SGST', rate: halfRate },
        ],
      };
      if (editingHSN) {
        await apiClient.put(`/catalogue/hsn-masters/${editingHSN.id}`, payload);
        showToast('Tenant HSN Master updated successfully', 'success');
      } else {
        await createCatalogueHsnMaster(payload);
        showToast(`HSN ${formData.code} saved to Tenant Masters successfully`, 'success');
      }
      invalidateHSNCache(formData.code);
      setIsModalOpen(false);
      fetchTenantHSN();
      fetchDirectory();
      if (activeTab === 'national') setActiveTab('tenant');
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save HSN Master', 'error');
    }
  };

  const exportAllDirectory = async () => fetchAllPaginated(async (page, limit) => {
    const params: Record<string, any> = { page, limit };
    const rawSearch = [
      directorySearch,
      directoryColumnFilters.hsn,
      directoryColumnFilters.description,
    ].filter(Boolean).join(' ').trim();
    if (rawSearch) params.q = rawSearch;
    const chap = directoryColumnFilters.chapter || selectedChapter;
    if (chap) params.chapter = Number(chap);
    const res = await apiClient.get('/catalogue/hsn-reference/search', { params });
    return { items: res.data?.data?.records || [], total: res.data?.data?.total };
  });

  const exportAllTenantHSN = async () => fetchAllPaginated(async (page, limit) => {
    const res = await fetchCatalogueHsnMasters({ page, limit, search: tenantSearch });
    const items = res.data?.data || [];
    const totalCount = res.data?.pagination_data?.total_results;
    return { items, total: totalCount };
  });

  return {
    activeTab, setActiveTab, directoryList, directoryLoading, directorySearch, setDirectorySearch,
    selectedChapter, setSelectedChapter, chaptersList, directoryPage, setDirectoryPage,
    directoryPageSize, setDirectoryPageSize, directoryTotal, directoryColumnFilters, setDirectoryColumnFilters,
    fetchDirectory, exportAllDirectory, tenantHsnList, tenantLoading, tenantSearch, setTenantSearch, tenantPage, setTenantPage,
    tenantPageSize, setTenantPageSize, tenantTotal, tenantColumnFilters, setTenantColumnFilters,
    fetchTenantHSN, exportAllTenantHSN, handleOpenCreate, handleBookmarkFromDirectory, handleOpenEdit, handleDelete,
    isModalOpen, setIsModalOpen, editingHSN, formData, setFormData, handleSubmit,
    deleteModalOpen, confirmDelete, setDeleteModalOpen, setHsnToDelete,
  };
}
