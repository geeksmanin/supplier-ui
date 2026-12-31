import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useToast, useMediaQuery, useRefreshOnVisible } from '@geeksman/core-ui';
import { useTenantApi } from '../../hooks/useTenantApi';
import type { Branch } from './BranchesList.types';

export function useBranchesList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { listBranches, deleteBranch } = useTenantApi();

  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const fetchBranches = useCallback(async () => {
    try {
      setLoading(true);
      const data = await listBranches();
      setBranches(data);
    } catch {
      showToast('Failed to load branches', 'error');
    } finally {
      setLoading(false);
    }
  }, [listBranches, showToast]);

  useEffect(() => {
    fetchBranches();
  }, [fetchBranches, location.key]);

  useRefreshOnVisible(() => {
    fetchBranches();
  });

  const handleDeleteClick = useCallback((id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setDeleteTargetId(id);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTargetId) return;
    try {
      await deleteBranch(deleteTargetId);
      showToast('Branch deleted successfully', 'success');
      setDeleteTargetId(null);
      fetchBranches();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete branch', 'error');
    }
  }, [deleteBranch, deleteTargetId, fetchBranches, showToast]);

  const onCreate = useCallback(
    (parentBranchId?: string) =>
      navigate(parentBranchId ? `/settings/branches/new?parent_branch_id=${parentBranchId}` : '/settings/branches/new'),
    [navigate]
  );

  const onEdit = useCallback(
    (id: string) => navigate(`/settings/branches/${id}/edit`),
    [navigate]
  );

  return {
    isDesktop,
    branches,
    loading,
    deleteTargetId,
    setDeleteTargetId,
    onRefresh: fetchBranches,
    onDelete: handleDeleteClick,
    handleConfirmDelete,
    onCreate,
    onEdit,
  };
}
