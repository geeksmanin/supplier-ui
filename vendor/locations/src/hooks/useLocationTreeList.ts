import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useMediaQuery, useRefreshOnVisible, useListKeyboardShortcuts } from '@geeksman/core-ui';
import { useLocations, LocationNode } from './useLocations';

export function useLocationTreeList() {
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
    onCreateNew: () => navigate(`/warehouses/new${window.location.search}`),
  });

  const highlightedId = searchParams.get('highlightedId');

  useEffect(() => {
    if (highlightedId && (treeData.length > 0 || listData.length > 0)) {
      const element = document.getElementById(`row-${highlightedId}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
        element.classList.add('row-flash-highlight');
        const timer = setTimeout(() => {
          element.classList.remove('row-flash-highlight');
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

  const refreshList = useCallback(() => {
    fetchList({
      q: listSearch,
      page: listPage,
      limit: listPageSize,
      code: listColumnFilters.code || '',
      name: listColumnFilters.name || '',
      location_type_id: listColumnFilters.location_type_id || '',
      is_active: listColumnFilters.is_active || '',
    });
  }, [fetchList, listSearch, listPage, listPageSize, listColumnFilters]);

  useEffect(() => {
    if (viewMode === 'list') refreshList();
  }, [viewMode, refreshList]);

  useRefreshOnVisible(() => {
    fetchTree();
    fetchTypesAndLocations();
    if (viewMode === 'list') refreshList();
  });

  const handleOpenCreate = (parentId?: string) => {
    const params = new URLSearchParams();
    if (parentId) params.set('parent_id', parentId);
    navigate(`/warehouses/new?${params.toString()}`);
  };

  const handleOpenEdit = (item: any) => navigate(`/warehouses/${item.id}/edit`);
  const handleDeletePrompt = (id: string) => setDeleteId(id);

  const handleConfirmDelete = async () => {
    if (!deleteId) return;
    try {
      await deleteLocation(deleteId);
      setDeleteId(null);
      fetchTree();
      fetchTypesAndLocations();
      if (viewMode === 'list') refreshList();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedNodes((prev) => ({ ...prev, [id]: prev[id] === false ? true : false }));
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
    extractAllNodeIds(treeData).forEach((id) => { next[id] = true; });
    setExpandedNodes(next);
  };

  const handleCollapseAll = () => {
    const next: Record<string, boolean> = {};
    extractAllNodeIds(treeData).forEach((id) => { next[id] = false; });
    setExpandedNodes(next);
  };

  return {
    isDesktop,
    deleteId,
    setDeleteId,
    handleConfirmDelete,
    viewProps: {
      treeData,
      types,
      allLocations,
      loading,
      expandedNodes,
      toggleExpand,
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
      onRefreshList: refreshList,
      onOpenCreate: handleOpenCreate,
      onOpenEdit: handleOpenEdit,
      onDelete: handleDeletePrompt,
      onNavigate: (path: string) => navigate(path),
    },
  };
}
