import React, { useState, useEffect } from 'react';
import { apiClient, useMediaQuery, useRefreshOnVisible, useToast, fetchAllPaginated } from '@geeksman/core-ui';
import type { Pricelist, PricelistFormData } from '../components/PricelistList.types';

export function usePricelistList() {
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const [data, setData] = useState<Pricelist[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedPricelistId, setSelectedPricelistId] = useState<number | null>(null);

  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState<PricelistFormData>({
    pricelist_code: '',
    name: '',
    type: 'SALES',
    company_id: 1,
    currency_id: 1,
    is_default: false,
    is_active: true,
    priority: 0,
    valid_from: '',
    valid_to: '',
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/pricing/pricelists', {
        params: { page: currentPage, limit: pageSize, search: debouncedSearch },
      });
      if (res.data?.data) {
        const result = Array.isArray(res.data.data) ? res.data.data : [res.data.data];
        setData(result);
        setTotal((res.data.pagination_data?.total_results || res.data.pagination?.total_results) || result.length);
      }
    } catch (err) {
      console.error('Failed to fetch pricelists:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(searchVal), 300);
    return () => clearTimeout(handler);
  }, [searchVal]);

  useEffect(() => {
    fetchData();
  }, [currentPage, pageSize, debouncedSearch]);

  useRefreshOnVisible(() => {
    fetchData();
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiClient.post('/pricing/pricelists', {
        pricelist_code: formData.pricelist_code,
        name: formData.name,
        type: formData.type,
        company_id: Number(formData.company_id),
        currency_id: Number(formData.currency_id),
        is_default: formData.is_default,
        is_active: formData.is_active,
        priority: Number(formData.priority),
        valid_from: formData.valid_from || null,
        valid_to: formData.valid_to || null,
      });
      setShowModal(false);
      setFormData({
        pricelist_code: '',
        name: '',
        type: 'SALES',
        company_id: 1,
        currency_id: 1,
        is_default: false,
        is_active: true,
        priority: 0,
        valid_from: '',
        valid_to: '',
      });
      fetchData();
    } catch (err) {
      console.error('Failed to create pricelist:', err);
      showToast({ title: 'Error', message: 'Failed to create pricelist. Check console for details.', variant: 'danger' });
    }
  };

  const handleExportAll = async () => {
    return fetchAllPaginated(async (page, limit) => {
      const res = await apiClient.get('/pricing/pricelists', {
        params: { page, limit, search: debouncedSearch },
      });
      const raw = res.data?.data;
      const items = raw ? (Array.isArray(raw) ? raw : [raw]) : [];
      const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
      return { items, total: totalCount };
    });
  };

  return {
    isDesktop,
    selectedPricelistId,
    setSelectedPricelistId,
    showModal,
    setShowModal,
    formData,
    setFormData,
    handleSubmit,
    listProps: {
      data,
      total,
      loading,
      currentPage,
      setCurrentPage,
      pageSize,
      setPageSize,
      searchVal,
      setSearchVal,
      onOpenCreateModal: () => setShowModal(true),
      onRowClick: (row: Pricelist) => setSelectedPricelistId(row.id),
      onExportAll: handleExportAll,
    },
  };
}
