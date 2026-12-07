import React, { useEffect, useState } from 'react';
import { useMediaQuery, useToast } from '@geeksman/core-ui';
import {
  fetchSupportLevels,
  createSupportLevel,
  updateSupportLevel,
  deleteSupportLevel,
} from '../../api/supportLevels';
import type { SupportLevel } from '../../types/ticket';
import { SupportLevelManagerDesktop } from './SupportLevelManager.desktop';
import { SupportLevelManagerMobile } from './SupportLevelManager.mobile';

const COLOR_PRESETS = [
  { label: 'Blue', value: '#2563eb' },
  { label: 'Indigo', value: '#4f46e5' },
  { label: 'Purple', value: '#9333ea' },
  { label: 'Emerald', value: '#059669' },
  { label: 'Amber', value: '#d97706' },
  { label: 'Orange', value: '#ea580c' },
  { label: 'Rose', value: '#e11d48' },
  { label: 'Dark Slate', value: '#334155' },
];

export const SupportLevelManager: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { showToast } = useToast();
  const [levels, setLevels] = useState<SupportLevel[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchVal, setSearchVal] = useState('');

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingLevel, setEditingLevel] = useState<SupportLevel | null>(null);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#2563eb');
  const [sortOrder, setSortOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const loadLevels = async () => {
    setLoading(true);
    try {
      const data = await fetchSupportLevels();
      setLevels(data);
    } catch (err) {
      console.error('Failed to load support levels', err);
      setLevels([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLevels();
  }, []);

  const handleOpenCreate = () => {
    setEditingLevel(null);
    setName('');
    setCode('');
    setDescription('');
    setColor('#2563eb');
    setSortOrder((levels.length + 1) * 10);
    setIsActive(true);
    setShowModal(true);
  };

  const handleOpenEdit = (lvl: SupportLevel) => {
    setEditingLevel(lvl);
    setName(lvl.name);
    setCode(lvl.code);
    setDescription(lvl.description || '');
    setColor(lvl.color || '#2563eb');
    setSortOrder(lvl.sort_order || 0);
    setIsActive(lvl.is_active ?? true);
    setShowModal(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Support level name is required', 'warning');
      return;
    }
    if (!code.trim()) {
      showToast('Support level code is required (e.g. L1, L2, NOC)', 'warning');
      return;
    }

    setSaving(true);
    try {
      if (editingLevel?.id) {
        await updateSupportLevel(editingLevel.id, {
          name: name.trim(),
          code: code.trim().toUpperCase(),
          description: description.trim(),
          color,
          sort_order: Number(sortOrder),
          is_active: isActive,
        });
        showToast('Support level updated successfully!', 'success');
      } else {
        await createSupportLevel({
          name: name.trim(),
          code: code.trim().toUpperCase(),
          description: description.trim(),
          color,
          sort_order: Number(sortOrder),
          is_active: isActive,
        });
        showToast('Support level created successfully!', 'success');
      }
      setShowModal(false);
      await loadLevels();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to save support level', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSupportLevel(id);
      showToast('Support level deleted', 'success');
      setDeleteId(null);
      await loadLevels();
    } catch (err: any) {
      showToast(err.response?.data?.message || 'Failed to delete support level', 'error');
    }
  };

  const props = {
    levels,
    loading,
    searchVal,
    setSearchVal,
    showModal,
    setShowModal,
    editingLevel,
    name,
    setName,
    code,
    setCode,
    description,
    setDescription,
    color,
    setColor,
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
    <SupportLevelManagerDesktop {...props} />
  ) : (
    <SupportLevelManagerMobile {...props} />
  );
};
