import { useState, useEffect, useMemo } from 'react';
import { useRefreshOnVisible, SelectOption } from '@geeksman/core-ui';
import {
  useLocationTypes,
  LocationType,
  LocationTypeTreeNode,
  LocationTypeFormData,
} from './useLocationTypes';

export const useLocationTypeListPage = () => {
  const {
    listData,
    treeData,
    total,
    loading,
    treeLoading,
    fetchList,
    fetchTree,
    createLocationType,
    updateLocationType,
    deleteLocationType,
    exportAllLocationTypes,
  } = useLocationTypes();

  const [viewMode, setViewMode] = useState<'chart' | 'tree' | 'table'>('chart');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchVal, setSearchVal] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<LocationType | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [modalSubmitting, setModalSubmitting] = useState(false);

  const [formData, setFormData] = useState<LocationTypeFormData>({
    code: '',
    name: '',
    description: '',
    parent_id: null,
    allow_self_nesting: false,
    role: 'SELLABLE_STORAGE',
    is_sellable: true,
    tier: 3,
    can_receive: false,
    can_store: true,
    can_pick: true,
    can_ship: false,
    is_active: true,
  });

  const reloadData = () => {
    fetchTree();
    fetchList(currentPage, pageSize, searchVal);
  };

  useEffect(() => {
    reloadData();
  }, [currentPage, pageSize, searchVal]);

  useRefreshOnVisible(() => {
    reloadData();
  });

  const toggleExpand = (id: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [id]: prev[id] === false ? true : false,
    }));
  };

  const handleExpandAll = () => {
    const allExpanded: Record<string, boolean> = {};
    const markExpanded = (nodes: LocationTypeTreeNode[]) => {
      nodes.forEach((n) => {
        allExpanded[n.id] = true;
        if (n.children) markExpanded(n.children);
      });
    };
    markExpanded(treeData);
    setExpandedNodes(allExpanded);
  };

  const handleCollapseAll = () => {
    setExpandedNodes({});
  };

  const handleOpenCreate = (prefilledParentId?: string) => {
    setEditItem(null);
    let parentTier = 0;
    if (prefilledParentId) {
      const p = listData.find((x) => x.id === prefilledParentId);
      if (p) parentTier = p.tier;
    }
    setFormData({
      code: '',
      name: '',
      description: '',
      parent_id: prefilledParentId || null,
      allow_self_nesting: false,
      role: prefilledParentId ? 'SELLABLE_STORAGE' : 'FACILITY',
      is_sellable: true,
      tier: parentTier > 0 ? parentTier + 1 : 1,
      can_receive: !prefilledParentId,
      can_store: true,
      can_pick: true,
      can_ship: !prefilledParentId,
      is_active: true,
    });
    setShowModal(true);
  };

  const handleOpenEdit = (item: LocationType) => {
    setEditItem(item);
    setFormData({
      code: item.code,
      name: item.name,
      description: item.description || '',
      parent_id: item.parent_id || null,
      allow_self_nesting: item.allow_self_nesting || false,
      role: item.role || 'SELLABLE_STORAGE',
      is_sellable: item.is_sellable ?? false,
      tier: item.tier || 3,
      can_receive: item.can_receive || false,
      can_store: item.can_store || false,
      can_pick: item.can_pick || false,
      can_ship: item.can_ship || false,
      is_active: item.is_active,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalSubmitting(true);
    try {
      if (editItem) {
        await updateLocationType(editItem.id, formData);
      } else {
        await createLocationType(formData);
      }
      setShowModal(false);
      reloadData();
    } catch (err) {
      console.error(err);
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmId) return;
    try {
      await deleteLocationType(deleteConfirmId);
      setDeleteConfirmId(null);
      reloadData();
    } catch (err) {
      console.error(err);
    }
  };

  const parentOptions: SelectOption[] = useMemo(() => {
    const opts: SelectOption[] = [{ value: '', label: '🚫 None (Root Facility Container)' }];
    listData.forEach((lt) => {
      if (!editItem || editItem.id !== lt.id) {
        opts.push({
          value: lt.id,
          label: `${lt.name} (${lt.code}) - Tier ${lt.tier} [${lt.role}]`,
        });
      }
    });
    return opts;
  }, [listData, editItem]);

  return {
    listData,
    treeData,
    total,
    loading,
    treeLoading,
    exportAllLocationTypes,
    viewMode,
    setViewMode,
    currentPage,
    setCurrentPage,
    pageSize,
    setPageSize,
    searchVal,
    setSearchVal,
    expandedNodes,
    setExpandedNodes,
    showModal,
    setShowModal,
    editItem,
    deleteConfirmId,
    setDeleteConfirmId,
    modalSubmitting,
    formData,
    setFormData,
    reloadData,
    toggleExpand,
    handleExpandAll,
    handleCollapseAll,
    handleOpenCreate,
    handleOpenEdit,
    handleSubmit,
    handleConfirmDelete,
    parentOptions,
  };
};
