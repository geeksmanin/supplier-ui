import React, { useState, useEffect } from 'react';
import { fetchCatalogueCategories } from './useCatalogueMasterApi';
<<<<<<< HEAD
import { useIsMobile, apiClient, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
=======
import { useIsMobile, apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
>>>>>>> origin/dev
import { CategoryItem, CategoryListDesktop } from '../components/CategoryList/CategoryList.desktop';

export const useCategoryList = () => {
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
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
  const [editingCategory, setEditingCategory] = useState<CategoryItem | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '', parent_id: '' });

  // Delete modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<number | null>(null);

  const fetchCategories = async () => {
    setLoading(true);
    setError('');
    try {
      const searchVal = columnFilters.name || searchQuery;
      const params = {
        page: currentPage,
        limit: pageSize,
        search: searchVal,
      };
      const res = await fetchCatalogueCategories(params);
      if (res.data && res.data.data) {
        setCategories(res.data.data);
        setTotalItems(res.data.pagination_data?.total_results || res.data.data.length);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch categories');
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
=======
  const handleExportAll = async () => {
    const searchVal = columnFilters.name || searchQuery;
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchCatalogueCategories({ page, limit, search: searchVal });
      const items = res.data?.data || [];
      const totalCount = res.data?.pagination_data?.total_results;
      return { items, total: totalCount };
    });
  };

>>>>>>> origin/dev
  useEffect(() => {
    fetchCategories();
  }, [currentPage, pageSize, searchQuery, columnFilters]);

  useRefreshOnVisible(() => {
    fetchCategories();
  });

  const handleOpenCreate = () => {
    setEditingCategory(null);
    setFormData({ name: '', description: '', parent_id: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat: CategoryItem) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name,
      description: cat.description || '',
      parent_id: cat.parent_id ? String(cat.parent_id) : '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setCategoryToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (categoryToDelete === null) return;
    try {
      await apiClient.delete(`/catalogue/categories/${categoryToDelete}`);
      showToast('Category deleted successfully', 'success');
      fetchCategories();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete category', 'error');
    } finally {
      setDeleteModalOpen(false);
      setCategoryToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        parent_id: formData.parent_id ? Number(formData.parent_id) : null,
      };

      if (editingCategory) {
        await apiClient.put(`/catalogue/categories/${editingCategory.id}`, payload);
        showToast('Category updated successfully', 'success');
      } else {
        await apiClient.post('/catalogue/categories', payload);
        showToast('Category created successfully', 'success');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save category', 'error');
    }
  };

  const props = {
    categories,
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
    onRefresh: fetchCategories,
<<<<<<< HEAD
=======
    onExportAll: handleExportAll,
>>>>>>> origin/dev
    handleOpenCreate,
    handleOpenEdit,
    handleDelete,
    isModalOpen,
    setIsModalOpen,
    editingCategory,
    formData,
    setFormData,
    handleSubmit,
    deleteModalOpen,
    confirmDelete,
    setDeleteModalOpen,
    setCategoryToDelete,
  };

  	return { isMobile, props };
};
