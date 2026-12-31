import { useState, useEffect } from 'react';
import { useToast } from '@geeksman/core-ui';
import { defaultBrandResolver } from '../../api/contactsAndBrands';
import {
  fetchQueryTypes,
  createQueryType,
  updateQueryType,
  deleteQueryType,
  createSubqueryType,
  updateSubqueryType,
  deleteSubqueryType,
} from '../../api/queryTypes';
import { fetchSupportLevels } from '../../api/supportLevels';
import type { QueryType, SubqueryType, SupportLevel, BrandOption } from '../../types/ticket';

export function useQueryTypeManager() {
  const { showToast } = useToast();
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [supportLevels, setSupportLevels] = useState<SupportLevel[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');

  // Available brands from catalogue
  const [availableBrands, setAvailableBrands] = useState<BrandOption[]>([]);
  const [brandsLoading, setBrandsLoading] = useState(true);

  // Query Type Modal State
  const [showQueryModal, setShowQueryModal] = useState(false);
  const [editingQuery, setEditingQuery] = useState<QueryType | null>(null);
  const [queryName, setQueryName] = useState('');
  const [queryDesc, setQueryDesc] = useState('');
  const [queryLevel, setQueryLevel] = useState('');
  const [querySortOrder, setQuerySortOrder] = useState(0);
  const [queryIsActive, setQueryIsActive] = useState(true);
  const [queryBrandIds, setQueryBrandIds] = useState<string[]>([]);
  const [savingQuery, setSavingQuery] = useState(false);

  // Subquery Modal State
  const [showSubqueryModal, setShowSubqueryModal] = useState(false);
  const [targetQueryTypeId, setTargetQueryTypeId] = useState<string>('');
  const [editingSubquery, setEditingSubquery] = useState<SubqueryType | null>(null);
  const [subqueryName, setSubqueryName] = useState('');
  const [subqueryDesc, setSubqueryDesc] = useState('');
  const [subqueryLevel, setSubqueryLevel] = useState('');
  const [subquerySortOrder, setSubquerySortOrder] = useState(0);
  const [subqueryIsActive, setSubqueryIsActive] = useState(true);
  const [savingSubquery, setSavingSubquery] = useState(false);

  // Delete Confirmations
  const [deleteQueryId, setDeleteQueryId] = useState<string | null>(null);
  const [deleteSubqueryId, setDeleteSubqueryId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [types, lvls] = await Promise.all([
        fetchQueryTypes(),
        fetchSupportLevels(),
      ]);
      setQueryTypes(types);
      setSupportLevels(lvls);
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to load query types', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Load catalogue brands for the query type brand assignment
  useEffect(() => {
    const loadBrands = async () => {
      setBrandsLoading(true);
      try {
        const brands = await defaultBrandResolver.getBrands();
        setAvailableBrands(brands);
      } catch {
        // non-critical — brands just won't show in assignment modal
      } finally {
        setBrandsLoading(false);
      }
    };
    loadBrands();
  }, []);

  // ── Query Type Handlers ──
  const handleOpenCreateQuery = () => {
    setEditingQuery(null);
    setQueryName('');
    setQueryDesc('');
    setQueryLevel(supportLevels[0]?.code || '');
    setQuerySortOrder(0);
    setQueryIsActive(true);
    setQueryBrandIds([]);
    setShowQueryModal(true);
  };

  const handleOpenEditQuery = (q: QueryType) => {
    setEditingQuery(q);
    setQueryName(q.name);
    setQueryDesc(q.description || '');
    setQueryLevel(q.level || supportLevels[0]?.code || '');
    setQuerySortOrder(q.sort_order || 0);
    setQueryIsActive(q.is_active ?? true);
    setQueryBrandIds(q.brand_ids || []);
    setShowQueryModal(true);
  };

  const handleSaveQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryName.trim()) {
      showToast('Query Type name is required', 'error');
      return;
    }

    setSavingQuery(true);
    try {
      if (editingQuery) {
        await updateQueryType(editingQuery.id, {
          name: queryName.trim(),
          description: queryDesc.trim(),
          level: queryLevel,
          sort_order: Number(querySortOrder),
          is_active: queryIsActive,
          brand_ids: queryBrandIds,
        });
        showToast('Query Type updated successfully', 'success');
      } else {
        await createQueryType({
          name: queryName.trim(),
          description: queryDesc.trim(),
          level: queryLevel,
          sort_order: Number(querySortOrder),
          is_active: queryIsActive,
          brand_ids: queryBrandIds,
        });
        showToast('Query Type created successfully', 'success');
      }
      setShowQueryModal(false);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save query type', 'error');
    } finally {
      setSavingQuery(false);
    }
  };

  const handleConfirmDeleteQuery = async () => {
    if (!deleteQueryId) return;
    try {
      await deleteQueryType(deleteQueryId);
      showToast('Query Type deleted successfully', 'success');
      setDeleteQueryId(null);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete query type', 'error');
    }
  };

  // ── Subquery Handlers ──
  const handleOpenCreateSubquery = (queryTypeId: string) => {
    const parentQt = queryTypes.find(qt => qt.id === queryTypeId);
    setTargetQueryTypeId(queryTypeId);
    setEditingSubquery(null);
    setSubqueryName('');
    setSubqueryDesc('');
    setSubqueryLevel(parentQt?.level || supportLevels[0]?.code || '');
    setSubquerySortOrder(0);
    setSubqueryIsActive(true);
    setShowSubqueryModal(true);
  };

  const handleOpenEditSubquery = (queryTypeId: string, sub: SubqueryType) => {
    setTargetQueryTypeId(queryTypeId);
    setEditingSubquery(sub);
    setSubqueryName(sub.name);
    setSubqueryDesc(sub.description || '');
    setSubqueryLevel(sub.level || supportLevels[0]?.code || '');
    setSubquerySortOrder(sub.sort_order || 0);
    setSubqueryIsActive(sub.is_active ?? true);
    setShowSubqueryModal(true);
  };

  const handleSaveSubquery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subqueryName.trim()) {
      showToast('Subquery name is required', 'error');
      return;
    }

    setSavingSubquery(true);
    try {
      if (editingSubquery) {
        await updateSubqueryType(editingSubquery.id, {
          query_type_id: targetQueryTypeId,
          name: subqueryName.trim(),
          description: subqueryDesc.trim(),
          level: subqueryLevel,
          sort_order: Number(subquerySortOrder),
          is_active: subqueryIsActive,
        });
        showToast('Subquery updated successfully', 'success');
      } else {
        await createSubqueryType({
          query_type_id: targetQueryTypeId,
          name: subqueryName.trim(),
          description: subqueryDesc.trim(),
          level: subqueryLevel,
          sort_order: Number(subquerySortOrder),
          is_active: subqueryIsActive,
        });
        showToast('Subquery created successfully', 'success');
      }
      setShowSubqueryModal(false);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save subquery', 'error');
    } finally {
      setSavingSubquery(false);
    }
  };

  const handleConfirmDeleteSubquery = async () => {
    if (!deleteSubqueryId) return;
    try {
      await deleteSubqueryType(deleteSubqueryId);
      showToast('Subquery deleted successfully', 'success');
      setDeleteSubqueryId(null);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete subquery', 'error');
    }
  };

  const filteredQueryTypes = queryTypes.filter((q) => {
    if (!search.trim()) return true;
    const matchParent = q.name.toLowerCase().includes(search.toLowerCase());
    const matchChild = (q.subqueries || []).some((s) =>
      s.name.toLowerCase().includes(search.toLowerCase())
    );
    return matchParent || matchChild;
  });

  const totalSubqueries = queryTypes.reduce(
    (acc, q) => acc + (q.subqueries?.length || 0),
    0
  );


  return {
    queryTypes,
    supportLevels,
    loading,
    search,
    setSearch,
    availableBrands,
    brandsLoading,
    showQueryModal,
    setShowQueryModal,
    editingQuery,
    queryName,
    setQueryName,
    queryDesc,
    setQueryDesc,
    queryLevel,
    setQueryLevel,
    querySortOrder,
    setQuerySortOrder,
    queryIsActive,
    setQueryIsActive,
    queryBrandIds,
    setQueryBrandIds,
    savingQuery,
    showSubqueryModal,
    setShowSubqueryModal,
    editingSubquery,
    subqueryName,
    setSubqueryName,
    subqueryDesc,
    setSubqueryDesc,
    subqueryLevel,
    setSubqueryLevel,
    subquerySortOrder,
    setSubquerySortOrder,
    subqueryIsActive,
    setSubqueryIsActive,
    savingSubquery,
    deleteQueryId,
    setDeleteQueryId,
    deleteSubqueryId,
    setDeleteSubqueryId,
    handleOpenCreateQuery,
    handleOpenEditQuery,
    handleSaveQuery,
    handleDeleteQuery: (_id?: string) => handleConfirmDeleteQuery(),
    handleOpenCreateSubquery,
    handleOpenEditSubquery,
    handleSaveSubquery,
    handleDeleteSubquery: (_id?: string) => handleConfirmDeleteSubquery(),
    filteredQueryTypes,
    totalSubqueries,
  };
}
