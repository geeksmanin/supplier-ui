import React, { useEffect, useState } from 'react';
import { useMediaQuery, useToast } from '@geeksman/core-ui';
import {
  fetchFilterTabs,
  createFilterTab,
  updateFilterTab,
  deleteFilterTab,
} from '../../api/filterTabs';
import { fetchQueryTypes } from '../../api/queryTypes';
import type { FilterTab, QueryType } from '../../types/ticket';
import { FilterTabManagerDesktop } from './FilterTabManager.desktop';
import { FilterTabManagerMobile } from './FilterTabManager.mobile';

const COLOR_PRESETS = [
  { label: 'Purple', value: '#7c3aed' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Indigo', value: '#4f46e5' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Dark Slate', value: '#334155' },
];

export const FilterTabManager: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const [tabs, setTabs] = useState<FilterTab[]>([]);
  const [queryTypes, setQueryTypes] = useState<QueryType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingTab, setEditingTab] = useState<FilterTab | null>(null);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [color, setColor] = useState('#059669');
  const [selectedQueryTypeIds, setSelectedQueryTypeIds] = useState<string[]>([]);
  const [selectedReferenceTypes, setSelectedReferenceTypes] = useState<string[]>([]);
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [tabsData, queryTypesData] = await Promise.all([
        fetchFilterTabs(),
        fetchQueryTypes(),
      ]);
      setTabs(tabsData);
      setQueryTypes(queryTypesData);
    } catch (err) {
      console.error('Failed to load filter tabs data', err);
      setTabs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenCreate = () => {
    setEditingTab(null);
    setName('');
    setSlug('');
    setColor('#059669');
    setSelectedQueryTypeIds([]);
    setSelectedReferenceTypes([]);
    setSortOrder((tabs.length + 1) * 10);
    setIsActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (tab: FilterTab) => {
    setEditingTab(tab);
    setName(tab.name);
    setSlug(tab.slug);
    setColor(tab.color || '#059669');
    setSelectedQueryTypeIds(tab.query_type_ids || []);
    setSelectedReferenceTypes(tab.reference_types || []);
    setSortOrder(tab.sort_order || 0);
    setIsActive(tab.is_active ?? true);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Tab name is required', 'warning');
      return;
    }
    const finalSlug = slug.trim() || name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '_');

    setSaving(true);
    try {
      if (editingTab?.id) {
        await updateFilterTab(editingTab.id, {
          name: name.trim(),
          slug: finalSlug,
          color,
          query_type_ids: selectedQueryTypeIds,
          reference_types: selectedReferenceTypes,
          sort_order: Number(sortOrder),
          is_active: isActive,
        });
        showToast('Filter tab updated successfully!', 'success');
      } else {
        await createFilterTab({
          name: name.trim(),
          slug: finalSlug,
          color,
          query_type_ids: selectedQueryTypeIds,
          reference_types: selectedReferenceTypes,
          sort_order: Number(sortOrder),
          is_active: isActive,
        });
        showToast('Filter tab created successfully!', 'success');
      }
      setShowModal(false);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save filter tab', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteFilterTab(id);
      showToast('Filter tab deleted', 'success');
      setDeleteId(null);
      await loadData();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete filter tab', 'error');
    }
  };

  const props = {
    tabs,
    queryTypes,
    loading,
    searchVal,
    setSearchVal,
    showModal,
    setShowModal,
    editingTab,
    name,
    setName,
    slug,
    setSlug,
    color,
    setColor,
    selectedQueryTypeIds,
    setSelectedQueryTypeIds,
    selectedReferenceTypes,
    setSelectedReferenceTypes,
    sortOrder,
    setSortOrder,
    isActive,
    setIsActive,
    saving,
    deleteId,
    setDeleteId,
    handleOpenCreate,
    handleOpenEdit,
    handleSave,
    handleDelete,
    COLOR_PRESETS,
  };

  return isDesktop ? (
    <FilterTabManagerDesktop {...props} />
  ) : (
    <FilterTabManagerMobile {...props} />
  );
};
