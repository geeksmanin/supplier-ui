import React, { useState, useEffect } from 'react';
import { fetchCatalogueBrands } from './useCatalogueMasterApi';
<<<<<<< HEAD
import { useIsMobile, apiClient, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
=======
import { useIsMobile, apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
>>>>>>> origin/dev
import { BrandItem, BrandListDesktop } from '../components/BrandList/BrandList.desktop';

export const useBrandList = () => {
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [brands, setBrands] = useState<BrandItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Pagination states
  const [searchQuery, setSearchQuery] = useState('');
  const [columnFilters, setColumnFilters] = useState<Record<string, string>>({});
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<BrandItem | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  // Delete modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [brandToDelete, setBrandToDelete] = useState<number | null>(null);

  const fetchBrands = async () => {
    setLoading(true);
    setError('');
    try {
      const searchVal = columnFilters.name || columnFilters.description || searchQuery;
      const params = {
        page: currentPage,
        limit: pageSize,
        search: searchVal,
      };
      const res = await fetchCatalogueBrands(params);
      if (res.data && res.data.data) {
        setBrands(res.data.data);
        setTotalItems(res.data.pagination_data?.total_results || res.data.data.length);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch brands');
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
=======
  const handleExportAll = async () => {
    const searchVal = columnFilters.name || columnFilters.description || searchQuery;
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchCatalogueBrands({ page, limit, search: searchVal });
      const items = res.data?.data || [];
      const totalCount = res.data?.pagination_data?.total_results;
      return { items, total: totalCount };
    });
  };

>>>>>>> origin/dev
  useEffect(() => {
    fetchBrands();
  }, [currentPage, pageSize, searchQuery, columnFilters]);

  useRefreshOnVisible(() => {
    fetchBrands();
  });

  const handleOpenCreate = () => {
    setEditingBrand(null);
    setFormData({ name: '', description: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (brand: BrandItem) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setBrandToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (brandToDelete === null) return;
    try {
      await apiClient.delete(`/catalogue/brands/${brandToDelete}`);
      showToast('Brand deleted successfully', 'success');
      fetchBrands();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete brand', 'error');
    } finally {
      setDeleteModalOpen(false);
      setBrandToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
      };

      if (editingBrand) {
        await apiClient.put(`/catalogue/brands/${editingBrand.id}`, payload);
        showToast('Brand updated successfully', 'success');
      } else {
        await apiClient.post('/catalogue/brands', payload);
        showToast('Brand created successfully', 'success');
      }
      setIsModalOpen(false);
      fetchBrands();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save brand', 'error');
    }
  };

  const props = {
    brands,
    loading,
    error,
    searchQuery,
    setSearchQuery,
    columnFilters,
    setColumnFilters,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    totalItems,
    onRefresh: fetchBrands,
<<<<<<< HEAD
=======
    onExportAll: handleExportAll,
>>>>>>> origin/dev
    handleOpenCreate,
    handleOpenEdit,
    handleDelete,
    isModalOpen,
    setIsModalOpen,
    editingBrand,
    formData,
    setFormData,
    handleSubmit,
    deleteModalOpen,
    confirmDelete,
    setDeleteModalOpen,
    setBrandToDelete,
  };

  	return { isMobile, props };
};
