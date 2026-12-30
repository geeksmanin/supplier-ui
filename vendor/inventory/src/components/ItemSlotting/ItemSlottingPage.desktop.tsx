import React, { useState } from 'react';
import { DataTable, Column, Select, SelectOption, Button, ConfirmModal } from '@geeksman/core-ui';
import { RefreshCw, Search, Trash2, MapPin, Star, Plus, Edit2, X } from 'lucide-react';
import { ItemSlottingRecord } from '../../hooks/useItemSlotting';
import { ItemSlottingModal } from './ItemSlottingModal';
import { getItemSlottingColumns } from './ItemSlottingPage.columns';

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
  onExportAll?: () => Promise<ItemSlottingRecord[]>;
  onNavigate?: (path: string) => void;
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
  onRefresh,
  onExportAll,
  setSearchQuery,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  onDeleteSlotting,
  onAssignSlotting,
  onNavigate,
}: any) => {
  const [deleteTarget, setDeleteTarget] = useState<ItemSlottingRecord | null>(null);
  const [modalState, setModalState] = useState<{ modalOpen: boolean; modalMode: 'create' | 'edit'; editingRecord: ItemSlottingRecord | null }>({
    modalOpen: false,
    modalMode: 'create',
    editingRecord: null,
  });
  const { modalOpen, modalMode, editingRecord } = modalState;

  const slotTypeOptions: SelectOption[] = [
    { value: '', label: 'All Slot Types' },
    { value: 'PRIMARY', label: 'PRIMARY (Main Storage)' },
    { value: 'OVERFLOW', label: 'OVERFLOW (Surplus Reserve)' },
    { value: 'PICK_FACE', label: 'PICK_FACE (Fast Picking)' },
    { value: 'STAGING', label: 'STAGING (Temporary Bay)' },
  ];

  const handleDeleteConfirm = () => {
    if (!deleteTarget) return;
    void onDeleteSlotting(deleteTarget.variant_id, deleteTarget.location_id);
    setDeleteTarget(null);
  };

  const columns = getItemSlottingColumns({ currentPage, pageSize, onNavigate, setModalState, setDeleteTarget });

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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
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
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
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
              setModalState({ modalOpen: true, modalMode: 'create', editingRecord: null });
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
        onExportAll={onExportAll}
        onRowClick={(row) => setModalState({ modalOpen: true, modalMode: 'edit', editingRecord: row })}
        loading={loading}
      />

      {/* ADD / EDIT ITEM SLOTTING MODAL */}
      <ItemSlottingModal
        isOpen={modalOpen}
        onClose={() => {
          setModalState((prev) => ({ ...prev, modalOpen: false, editingRecord: null }));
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
        confirmText="Remove"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};