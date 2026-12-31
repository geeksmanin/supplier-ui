import React from 'react';
import { Select, SelectOption } from '@geeksman/core-ui';

interface ItemSlottingFilterDrawerMobileProps {
  isOpen: boolean;
  onClose: () => void;
  locationFilter: string;
  setLocationFilter: (loc: string) => void;
  slotTypeFilter: string;
  setSlotTypeFilter: (st: string) => void;
  roomOptions: SelectOption[];
  slotTypeOptions: SelectOption[];
}

export const ItemSlottingFilterDrawerMobile: React.FC<ItemSlottingFilterDrawerMobileProps> = ({
  isOpen,
  onClose,
  locationFilter,
  setLocationFilter,
  slotTypeFilter,
  setSlotTypeFilter,
  roomOptions,
  slotTypeOptions,
}) => {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        zIndex: 100,
        display: 'flex',
        alignItems: 'flex-end',
      }}
      onClick={onClose}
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
              onClose();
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
          onClick={onClose}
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
  );
};
