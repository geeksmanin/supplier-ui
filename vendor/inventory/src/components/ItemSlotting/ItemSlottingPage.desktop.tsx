import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, Column, Select, SelectOption, Button, ConfirmModal } from '@geeksman/core-ui';
import { RefreshCw, Search, Trash2, MapPin, Star, Plus, Edit2, X } from 'lucide-react';
import { ItemSlottingRecord } from '../../hooks/useItemSlotting';
import { ItemSlottingModal } from './ItemSlottingModal';

export interface ItemSlottingPageDesktopProps {
  slottings: ItemSlottingRecord[];
  total: number;
  loading: boolean;
  error: string | null;
  roomOptions: SelectOption[];
  locationFilter: string;
  setLocationFilter: (loc: string) => void;
  slotTypeFilter: string;
  setSlotTypeFilter: (st: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  currentPage: number;
  setCurrentPage: (p: number) => void;
  pageSize: number;
  setPageSize: (ps: number) => void;
  onRefresh: () => void;
  onDeleteSlotting: (variantId: string, locationId: string) => Promise<boolean>;
  onAssignSlotting: (
    variantId: string,
    locationId: string,
    slotType: string,
    isDefault: boolean,
    remarks?: string
  ) => Promise<boolean>;
}

export const ItemSlottingPageDesktop: React.FC<ItemSlottingPageDesktopProps> = ({
  slottings,
  total,
  loading,
  error,
  roomOptions,
  locationFilter,
  setLocationFilter,
  slotTypeFilter,
  setSlotTypeFilter,
  searchQuery,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  onRefresh,
  onDeleteSlotting,
  onAssignSlotting,
}) => {
  const navigate = useNavigate();
  const [deleteTarget, setDeleteTarget] = useState<ItemSlottingRecord | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  // Add / Edit Modal state
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [editingRecord, setEditingRecord] = useState<ItemSlottingRecord | null>(null);

  // Debounced search state
  const [localSearch, setLocalSearch] = useState<string>(searchQuery);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (localSearch !== searchQuery) {
        setSearchQuery(localSearch);
        setCurrentPage(1);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [localSearch, searchQuery, setSearchQuery, setCurrentPage]);

  const slotTypeOptions: SelectOption[] = [
    { value: '', label: 'All Slot Types' },
    { value: 'PRIMARY', label: 'PRIMARY (Main Storage)' },
    { value: 'OVERFLOW', label: 'OVERFLOW (Surplus Reserve)' },
    { value: 'PICK_FACE', label: 'PICK_FACE (Fast Picking)' },
    { value: 'STAGING', label: 'STAGING (Temporary Bay)' },
  ];

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await onDeleteSlotting(deleteTarget.variant_id, deleteTarget.location_id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const columns: Column<ItemSlottingRecord>[] = [
    {
      key: 'index',
      label: '#',
      width: '52px',
      align: 'center',
      render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1,
    },
    {
      key: 'sku_code',
      label: 'SKU Code',
      width: '140px',
      render: (_, record) => {
        const sku = record.sku_code || record.variant_id;
        return (
          <span
            style={{
              fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
              fontWeight: 700,
              fontSize: '12.5px',
              color: '#0284c7',
              cursor: 'pointer',
              textDecoration: 'none',
            }}
            onClick={() => navigate(`/variants/${encodeURIComponent(record.variant_id)}`)}
            title="Click to view variant details"
          >
            {sku}
          </span>
        );
      },
    },
    {
      key: 'variant_name',
      label: 'Variant Name',
      width: '320px',
      render: (_, record) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <span
            style={{
              fontWeight: 600,
              fontSize: '13px',
              color: '#0f172a',
              lineHeight: 1.35,
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/variants/${encodeURIComponent(record.variant_id)}`)}
          >
            {record.variant_name || `Variant #${record.variant_id}`}
          </span>
          {record.remarks && (
            <span style={{ fontSize: '11px', color: '#64748b' }}>
              {record.remarks}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'location_name',
      label: 'Storage Room / Bin',
      width: '180px',
      render: (_, record) => {
        const displayName = record.location_name || record.location_code || record.location_id;
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '4px 10px',
              backgroundColor: '#f0fdf4',
              color: '#166534',
              border: '1px solid #bbf7d0',
              borderRadius: 8,
              fontSize: '12.5px',
              fontWeight: 600,
            }}
          >
            <MapPin size={13} color="#16a34a" />
            {displayName}
          </span>
        );
      },
    },
    {
      key: 'slot_type',
      label: 'Slot Type',
      width: '130px',
      render: (val) => {
        const typeStr = String(val || 'PRIMARY');
        const isPrimary = typeStr === 'PRIMARY';
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: 6,
              fontSize: '11.5px',
              fontWeight: 700,
              letterSpacing: '0.02em',
              backgroundColor: isPrimary ? '#eff6ff' : '#fffbeb',
              color: isPrimary ? '#1d4ed8' : '#b45309',
              border: `1px solid ${isPrimary ? '#bfdbfe' : '#fde68a'}`,
            }}
          >
            {typeStr}
          </span>
        );
      },
    },
    {
      key: 'is_default_putaway',
      label: 'Default Putaway',
      width: '140px',
      align: 'center',
      render: (val) =>
        val ? (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '3px 8px',
              backgroundColor: '#ecfdf5',
              color: '#065f46',
              border: '1px solid #a7f3d0',
              borderRadius: 12,
              fontSize: '11px',
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#10b981" color="#10b981" />
            Default
          </span>
        ) : (
          <span style={{ color: '#94a3b8', fontSize: '12px' }}>—</span>
        ),
    },
    {
      key: 'source_integration',
      label: 'Source',
      width: '130px',
      render: (val) => (
        <span
          style={{
            fontSize: '11.5px',
            color: '#475569',
            backgroundColor: '#f1f5f9',
            padding: '2px 7px',
            borderRadius: 4,
          }}
        >
          {String(val || 'MANUAL')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '90px',
      align: 'center',
      render: (_, record) => (
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setEditingRecord(record);
              setModalMode('edit');
              setModalOpen(true);
            }}
            title="Edit room allotment"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 6px',
              color: '#0284c7',
              borderRadius: 6,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#e0f2fe';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Edit2 size={15} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setDeleteTarget(record);
            }}
            title="Remove room assignment"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px 6px',
              color: '#94a3b8',
              borderRadius: 6,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'color 0.15s, background-color 0.15s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ef4444';
              e.currentTarget.style.backgroundColor = '#fee2e2';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#94a3b8';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <Trash2 size={15} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div
      style={{
        width: '100%',
        padding: '1.25rem 1.75rem',
        boxSizing: 'border-box',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
      }}
    >
      {/* INTEGRATED FILTER TOOLBAR (Zero Duplicate Giant Heading - Rule 8) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: '1rem',
          backgroundColor: '#ffffff',
          padding: '12px 16px',
          borderRadius: 12,
          border: '1px solid #e2e8f0',
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', flex: 1 }}>
          {/* Search Input */}
          <div style={{ position: 'relative', width: 260 }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#94a3b8',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search SKU or Variant..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: '7px 28px 7px 32px',
                borderRadius: 8,
                border: '1px solid #cbd5e1',
                fontSize: 13,
                outline: 'none',
                backgroundColor: '#ffffff',
              }}
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  setSearchQuery('');
                  setCurrentPage(1);
                }}
                style={{
                  position: 'absolute',
                  right: 8,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  padding: 2,
                  cursor: 'pointer',
                  color: '#94a3b8',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Room Filter Dropdown */}
          <div style={{ width: 220 }}>
            <Select
              value={locationFilter}
              onChange={(val) => {
                setLocationFilter(String(val || ''));
                setCurrentPage(1);
              }}
              options={roomOptions}
              placeholder="Filter by Room..."
            />
          </div>

          {/* Slot Type Dropdown */}
          <div style={{ width: 190 }}>
            <Select
              value={slotTypeFilter}
              onChange={(val) => {
                setSlotTypeFilter(String(val || ''));
                setCurrentPage(1);
              }}
              options={slotTypeOptions}
              placeholder="Filter Slot Type..."
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Button
            variant="ghost"
            onClick={onRefresh}
            disabled={loading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              padding: '7px 14px',
            }}
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh
          </Button>

          <Button
            variant="primary"
            onClick={() => {
              setEditingRecord(null);
              setModalMode('create');
              setModalOpen(true);
            }}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              fontSize: 13,
              fontWeight: 600,
              padding: '7px 16px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
            }}
          >
            <Plus size={15} />
            Add Item Slot
          </Button>
        </div>
      </div>

      {/* ERROR BANNER */}
      {error && (
        <div
          style={{
            padding: '10px 14px',
            marginBottom: '1rem',
            backgroundColor: '#fef2f2',
            color: '#b91c1c',
            border: '1px solid #fecaca',
            borderRadius: 8,
            fontSize: 13,
          }}
        >
          {error}
        </div>
      )}

      {/* DATALIST TABLE */}
      <DataTable
        columns={columns}
        data={slottings}
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={total}
        loading={loading}
      />

      {/* ADD / EDIT ITEM SLOTTING MODAL */}
      <ItemSlottingModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingRecord(null);
        }}
        mode={modalMode}
        initialRecord={editingRecord}
        roomOptions={roomOptions}
        onSave={onAssignSlotting}
      />

      {/* DELETE CONFIRMATION MODAL */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Storage Room Allotment"
        message={`Are you sure you want to remove the slotting for "${deleteTarget?.variant_name || deleteTarget?.variant_id}" in ${deleteTarget?.location_name || deleteTarget?.location_id}?`}
        confirmText={deleting ? 'Removing...' : 'Remove'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
