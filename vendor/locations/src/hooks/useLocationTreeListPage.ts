import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { fetchAllPaginated, useMediaQuery, useRefreshOnVisible, useListKeyboardShortcuts } from '@geeksman/core-ui';
import { useLocations } from './useLocations';
import { searchLocations } from '../services/locationService';
import type { LocationNode, LocationTreeListDesktopProps } from '../components/LocationTreeList.types';

export function useLocationTreeListPage() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const {
    treeData,
    types,
    allLocations,
    loading,
    listData,
    listTotal,
    listLoading,
    fetchTree,
    fetchTypesAndLocations,
    fetchList,
    deleteLocation,
  } = useLocations();

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({});
  const [zoom, setZoom] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'tree' | 'list'>('tree');
  const [listPage, setListPage] = useState(1);
  const [listPageSize, setListPageSize] = useState(10);
  const [listSearch, setListSearch] = useState('');
  const [listColumnFilters, setListColumnFilters] = useState<Record<string, string>>({});
  const [deleteId, setDeleteId] = useState<string | null>(null);

  useListKeyboardShortcuts({
    onCreateNew: () => navigate('/warehouses/new'),
  });

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && (treeData.length > 0 || listData.length > 0)) {
      const el = document.getElementById(`row-${highlightedId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          el.classList.remove('row-flash-highlight');
          setSearchParams(
            (prev) => {
              const next = new URLSearchParams(prev);
              next.delete('highlightedId');
              return next;
            },
            { replace: true }
          );
        }, 2000);
        return () => clearTimeout(timer);
      }
    }
  }, [highlightedId, treeData, listData, setSearchParams]);

  useEffect(() => {
    fetchTree();
    fetchTypesAndLocations();
  }, [fetchTree, fetchTypesAndLocations]);

  useEffect(() => {
    if (viewMode === 'list') {
      fetchList({
        q: listSearch,
        page: listPage,
        limit: listPageSize,
        code: listColumnFilters.code || '',
        name: listColumnFilters.name || '',
        location_type_id: listColumnFilters.location_type_id || '',
        is_active: listColumnFilters.is_active || '',
      });
    }
  }, [viewMode, listPage, listPageSize, listSearch, listColumnFilters, fetchList]);

  useRefreshOnVisible(() => {
    fetchTree();
    fetchTypesAndLocations();
    if (viewMode === 'list') {
      fetchList({
        q: listSearch,
        page: listPage,
        limit: listPageSize,
        code: listColumnFilters.code || '',
        name: listColumnFilters.name || '',
        location_type_id: listColumnFilters.location_type_id || '',
        is_active: listColumnFilters.is_active || '',
      });
    }
  });

  const handleOpenCreate = (parentId?: string) => {
    const params = new URLSearchParams();
    if (parentId) params.set('parent_id', parentId);
    navigate(`/warehouses/new?${params.toString()}`);
  };

  const handleOpenEdit = (item: any) => {
    navigate(`/warehouses/${item.id}/edit`);
  };

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteLocation(deleteId);
      setDeleteId(null);
      fetchTree();
      fetchTypesAndLocations();
      if (viewMode === 'list') {
        fetchList({
          q: listSearch,
          page: listPage,
          limit: listPageSize,
          code: listColumnFilters.code || '',
          name: listColumnFilters.name || '',
          location_type_id: listColumnFilters.location_type_id || '',
          is_active: listColumnFilters.is_active || '',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const extractAllNodeIds = useCallback((nodes: LocationNode[]): string[] => {
    const ids: string[] = [];
    const traverse = (list: LocationNode[]) => {
      for (const node of list) {
        ids.push(node.id);
        if (node.children?.length) traverse(node.children);
      }
    };
    traverse(nodes);
    return ids;
  }, []);

  const handleExpandAll = () => {
    const next: Record<string, boolean> = {};
    extractAllNodeIds(treeData).forEach((id) => {
      next[id] = true;
    });
    setExpandedNodes(next);
  };

  const handleCollapseAll = () => {
    const next: Record<string, boolean> = {};
    extractAllNodeIds(treeData).forEach((id) => {
      next[id] = false;
    });
    setExpandedNodes(next);
  };

  const viewProps: LocationTreeListDesktopProps = {
    treeData,
    types,
    allLocations,
    loading,
    expandedNodes,
    toggleExpand: (id: string) => setExpandedNodes((prev) => ({ ...prev, [id]: prev[id] === false ? true : false })),
    zoom,
    onZoomIn: () => setZoom((prev) => Math.min(2.0, Number((prev + 0.15).toFixed(2)))),
    onZoomOut: () => setZoom((prev) => Math.max(0.4, Number((prev - 0.15).toFixed(2)))),
    onResetZoom: () => setZoom(1),
    onExpandAll: handleExpandAll,
    onCollapseAll: handleCollapseAll,
    viewMode,
    setViewMode,
    listData,
    listTotal,
    listPage,
    setListPage,
    listPageSize,
    setListPageSize,
    listSearch,
    setListSearch,
    listColumnFilters,
    setListColumnFilters,
    listLoading,
    onRefreshList: () =>
      fetchList({
        q: listSearch,
        page: listPage,
        limit: listPageSize,
        code: listColumnFilters.code || '',
        name: listColumnFilters.name || '',
        location_type_id: listColumnFilters.location_type_id || '',
        is_active: listColumnFilters.is_active || '',
      }),
    onExportAllList: async () =>
      fetchAllPaginated(async (page, limit) => {
        const res = await searchLocations({
          q: listSearch,
          page,
          limit,
          code: listColumnFilters.code || '',
          name: listColumnFilters.name || '',
          location_type_id: listColumnFilters.location_type_id || '',
          is_active: listColumnFilters.is_active || '',
        });
        const items = res.data?.data || [];
        const totalCount = res.data?.pagination_data?.total_results ?? res.data?.pagination?.total_results;
        return { items, total: totalCount };
      }),
    onOpenCreate: handleOpenCreate,
    onOpenEdit: handleOpenEdit,
    onDelete: (id: string) => setDeleteId(id),
    onNavigate: navigate,
  };

  return {
    isDesktop,
    deleteId,
    setDeleteId,
    handleConfirmDelete,
    viewProps,
  };
}
