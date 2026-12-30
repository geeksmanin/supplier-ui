import React, { useState, useEffect } from 'react';
import { fetchCatalogueGroups } from './useCatalogueMasterApi';
<<<<<<< HEAD
import { useIsMobile, apiClient, useToast, useRefreshOnVisible } from '@geeksman/core-ui';
=======
import { useIsMobile, apiClient, useToast, useRefreshOnVisible, fetchAllPaginated } from '@geeksman/core-ui';
>>>>>>> origin/dev
import { GroupItem, GroupListDesktop } from '../components/GroupList/GroupList.desktop';

export const useGroupList = () => {
  const { showToast } = useToast();
  const isMobile = useIsMobile();
  const [groups, setGroups] = useState<GroupItem[]>([]);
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
  const [editingGroup, setEditingGroup] = useState<GroupItem | null>(null);
  const [formData, setFormData] = useState({ name: '', description: '' });

  // Delete modal states
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<number | null>(null);

  const fetchGroups = async () => {
    setLoading(true);
    setError('');
    try {
      const searchVal = columnFilters.name || searchQuery;
      const params = {
        page: currentPage,
        limit: pageSize,
        search: searchVal,
      };
      const res = await fetchCatalogueGroups(params);
      if (res.data && res.data.data) {
        setGroups(res.data.data);
        setTotalItems(res.data.pagination_data?.total_results || res.data.data.length);
      }
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch product groups');
    } finally {
      setLoading(false);
    }
  };

<<<<<<< HEAD
=======
  const handleExportAll = async () => {
    const searchVal = columnFilters.name || searchQuery;
    return fetchAllPaginated(async (page, limit) => {
      const res = await fetchCatalogueGroups({ page, limit, search: searchVal });
      const items = res.data?.data || [];
      const totalCount = res.data?.pagination_data?.total_results;
      return { items, total: totalCount };
    });
  };

>>>>>>> origin/dev
  useEffect(() => {
    fetchGroups();
  }, [currentPage, pageSize, searchQuery, columnFilters]);

  useRefreshOnVisible(() => {
    fetchGroups();
  });

  const handleOpenCreate = () => {
    setEditingGroup(null);
    setFormData({ name: '', description: '' });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (grp: GroupItem) => {
    setEditingGroup(grp);
    setFormData({
      name: grp.name,
      description: grp.description || '',
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: number) => {
    setGroupToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (groupToDelete === null) return;
    try {
      await apiClient.delete(`/catalogue/groups/${groupToDelete}`);
      showToast('Product group deleted successfully', 'success');
      fetchGroups();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete group', 'error');
    } finally {
      setDeleteModalOpen(false);
      setGroupToDelete(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
      };

      if (editingGroup) {
        await apiClient.put(`/catalogue/groups/${editingGroup.id}`, payload);
        showToast('Product group updated successfully', 'success');
      } else {
        await apiClient.post('/catalogue/groups', payload);
        showToast('Product group created successfully', 'success');
      }
      setIsModalOpen(false);
      fetchGroups();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save group', 'error');
    }
  };

  const props = {
    groups,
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
    onRefresh: fetchGroups,
<<<<<<< HEAD
=======
    onExportAll: handleExportAll,
>>>>>>> origin/dev
    handleOpenCreate,
    handleOpenEdit,
    handleDelete,
    isModalOpen,
    setIsModalOpen,
    editingGroup,
    formData,
    setFormData,
    handleSubmit,
    deleteModalOpen,
    confirmDelete,
    setDeleteModalOpen,
    setGroupToDelete,
  };

  	return { isMobile, props };
};
