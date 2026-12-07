import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Select, SelectOption, ConfirmModal } from '@geeksman/core-ui';
import { Search, MapPin, Star, Trash2, Filter, Plus, Edit2, X } from 'lucide-react';
import { ItemSlottingRecord } from '../../hooks/useItemSlotting';
import { ItemSlottingModal } from './ItemSlottingModal';

export interface ItemSlottingPageMobileProps {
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

export const ItemSlottingPageMobile: React.FC<ItemSlottingPageMobileProps> = ({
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
  onRefresh,
  onDeleteSlotting,
  onAssignSlotting,
}) => {
  const navigate = useNavigate();
  const [showFilterDrawer, setShowFilterDrawer] = useState(false);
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
    { value: 'PRIMARY', label: 'PRIMARY' },
    { value: 'OVERFLOW', label: 'OVERFLOW' },
    { value: 'PICK_FACE', label: 'PICK_FACE' },
    { value: 'STAGING', label: 'STAGING' },
  ];

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await onDeleteSlotting(deleteTarget.variant_id, deleteTarget.location_id);
    setDeleting(false);
    setDeleteTarget(null);
  };

  const activeFilterCount = (locationFilter ? 1 : 0) + (slotTypeFilter ? 1 : 0);

  return (
    <div
      style={{
        width: '100%',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
        fontFamily: 'Inter, system-ui, -apple-system, sans-serif',
        paddingBottom: 80,
      }}
    >
      {/* MOBILE HEADER & SEARCH */}
      <div
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 20,
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '10px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}
      >
        <div style={{ position: 'relative', flex: 1 }}>
          <Search
            size={16}
            style={{
              position: 'absolute',
              left: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              color: '#94a3b8',
            }}
          />
          <input
            type="text"
            placeholder="Search SKU or item..."
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            style={{
              width: '100%',
              boxSizing: 'border-box',
              padding: '8px 28px 8px 32px',
              borderRadius: 8,
              border: '1px solid #cbd5e1',
              fontSize: 13,
              backgroundColor: '#f8fafc',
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

        <button
          type="button"
          onClick={() => setShowFilterDrawer(true)}
          style={{
            position: 'relative',
            padding: '8px 12px',
            borderRadius: 8,
            border: '1px solid #cbd5e1',
            backgroundColor: activeFilterCount > 0 ? '#eff6ff' : '#ffffff',
            color: activeFilterCount > 0 ? '#2563eb' : '#475569',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Filter size={15} />
          {activeFilterCount > 0 && (
            <span
              style={{
                backgroundColor: '#2563eb',
                color: '#ffffff',
                borderRadius: '50%',
                width: 16,
                height: 16,
                fontSize: 10,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {activeFilterCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => {
            setEditingRecord(null);
            setModalMode('create');
            setModalOpen(true);
          }}
          style={{
            padding: '8px 12px',
            borderRadius: 8,
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Plus size={15} />
          <span>Add</span>
        </button>
      </div>

      {/* FILTER BOTTOM SHEET */}
      {showFilterDrawer && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(0,0,0,0.5)',
            zIndex: 100,
            display: 'flex',
            alignItems: 'flex-end',
          }}
          onClick={() => setShowFilterDrawer(false)}
        >
          <div
            style={{
              width: '100%',
              backgroundColor: '#ffffff',
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
              padding: '18px 16px 28px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#0f172a' }}>Filter Slottings</span>
              <button
                type="button"
                onClick={() => {
                  setLocationFilter('');
                  setSlotTypeFilter('');
                  setShowFilterDrawer(false);
                }}
                style={{ background: 'none', border: 'none', color: '#2563eb', fontSize: 13, fontWeight: 600 }}
              >
                Reset
              </button>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                Storage Room
              </label>
              <Select
                value={locationFilter}
                onChange={(val) => setLocationFilter(String(val || ''))}
                options={roomOptions}
                placeholder="All Storage Rooms"
              />
            </div>

            <div>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#64748b', marginBottom: 6 }}>
                Slot Type
              </label>
              <Select
                value={slotTypeFilter}
                onChange={(val) => setSlotTypeFilter(String(val || ''))}
                options={slotTypeOptions}
                placeholder="All Slot Types"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowFilterDrawer(false)}
              style={{
                width: '100%',
                padding: '10px',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                border: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                marginTop: 6,
              }}
            >
              Apply Filters
            </button>
          </div>
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div style={{ margin: 12, padding: 10, backgroundColor: '#fef2f2', color: '#dc2626', borderRadius: 8, fontSize: 12 }}>
          {error}
        </div>
      )}

      {/* ITEMS LIST (Dense zebra cards with serial badge - Rule 4) */}
      <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {loading && (
          <div style={{ padding: 24, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
            Loading storage slottings...
          </div>
        )}

        {!loading && slottings.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>
            No item slottings found.
          </div>
        )}

        {!loading &&
          slottings.map((item, idx) => {
            const serialNo = (currentPage - 1) * pageSize + idx + 1;
            const displayName = item.location_name || item.location_code || item.location_id;
            const sku = item.sku_code || item.variant_id;

            return (
              <div
                key={item.id || idx}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: 10,
                  border: '1px solid #e2e8f0',
                  padding: '10px 12px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 10,
                }}
              >
                {/* Serial Badge */}
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    backgroundColor: '#eff6ff',
                    border: '1px solid #bfdbfe',
                    color: '#2563eb',
                    fontSize: 11,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  {serialNo}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontFamily: 'monospace',
                        fontWeight: 700,
                        fontSize: 12,
                        color: '#0284c7',
                        cursor: 'pointer',
                      }}
                      onClick={() => navigate(`/variants/${encodeURIComponent(item.variant_id)}`)}
                    >
                      {sku}
                    </span>
                    {item.is_default_putaway && (
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 3,
                          padding: '1px 6px',
                          backgroundColor: '#ecfdf5',
                          color: '#065f46',
                          borderRadius: 10,
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        <Star size={10} fill="#10b981" color="#10b981" />
                        Default
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 600,
                      color: '#0f172a',
                      marginTop: 2,
                      lineHeight: 1.3,
                    }}
                    onClick={() => navigate(`/variants/${encodeURIComponent(item.variant_id)}`)}
                  >
                    {item.variant_name || `Variant #${item.variant_id}`}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 6, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        padding: '2px 7px',
                        backgroundColor: '#f0fdf4',
                        color: '#166534',
                        borderRadius: 6,
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      <MapPin size={11} color="#16a34a" />
                      {displayName}
                    </span>

                    <span
                      style={{
                        padding: '1px 6px',
                        borderRadius: 4,
                        fontSize: 10.5,
                        fontWeight: 600,
                        backgroundColor: item.slot_type === 'PRIMARY' ? '#eff6ff' : '#fffbeb',
                        color: item.slot_type === 'PRIMARY' ? '#1d4ed8' : '#b45309',
                      }}
                    >
                      {item.slot_type}
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingRecord(item);
                      setModalMode('edit');
                      setModalOpen(true);
                    }}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#0284c7',
                      padding: 4,
                      cursor: 'pointer',
                    }}
                    title="Edit room assignment"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#94a3b8',
                      padding: 4,
                      cursor: 'pointer',
                    }}
                    title="Remove room assignment"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
      </div>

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

      {/* CONFIRM DELETE MODAL */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove Room Allotment"
        message={`Remove ${deleteTarget?.variant_name || deleteTarget?.variant_id} from ${deleteTarget?.location_name || deleteTarget?.location_id}?`}
        confirmText={deleting ? 'Removing...' : 'Remove'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};

