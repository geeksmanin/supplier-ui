import React from 'react';
import { MobileBottomBanner } from '../Mobile/MobileBottomBanner';
import type { DataListDateFilterConfig, DataListDateFilterOption, DataListFilterOption } from './DataListMobile.types';

export const DEFAULT_DATE_PRESETS: DataListDateFilterOption[] = [
  { label: 'All Time', value: '' },
  { label: 'Today', value: '1day' },
  { label: 'Last 7 Days', value: '1week' },
  { label: 'Last 30 Days', value: '1month' },
  { label: 'Last 1 Year', value: '1year' },
  { label: 'Custom', value: 'custom' },
];

export interface DataListFilterBannerProps {
  isOpen: boolean;
  onClose: () => void;
  hasActiveFilter: boolean;
  filterOptions: DataListFilterOption[];
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  dateFilter?: DataListDateFilterConfig;
  customFiltersContent?: React.ReactNode;
}

export const DataListFilterBanner: React.FC<DataListFilterBannerProps> = ({
  isOpen,
  onClose,
  hasActiveFilter,
  filterOptions,
  selectedFilter,
  onFilterChange,
  dateFilter,
  customFiltersContent,
}) => (
  <MobileBottomBanner
    isOpen={isOpen}
    onClose={onClose}
    title="Filter Records"
    subtitle="Customize dates and status filters"
    height="auto"
    maxHeight="82vh"
    headerRight={
      hasActiveFilter ? (
        <button
          type="button"
          onClick={() => {
            onFilterChange?.('');
            dateFilter?.onChange?.('');
            dateFilter?.onCustomStartDateChange?.('');
            dateFilter?.onCustomEndDateChange?.('');
            onClose();
          }}
          style={{
            border: 'none',
            background: 'none',
            color: '#ef4444',
            fontSize: '0.8rem',
            fontWeight: 700,
            cursor: 'pointer',
            padding: '4px 8px',
          }}
        >
          Clear All
        </button>
      ) : undefined
    }
  >
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', padding: '1rem', overflowY: 'auto' }}>
      {dateFilter && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Filter by Date Range
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.45rem' }}>
            {(dateFilter.options || DEFAULT_DATE_PRESETS).map((preset) => {
              const isSelected = dateFilter.selectedValue === preset.value || (!dateFilter.selectedValue && preset.value === '');
              return (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => dateFilter.onChange?.(preset.value)}
                  style={{
                    padding: '0.5rem 0.4rem',
                    borderRadius: '10px',
                    border: isSelected ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    color: isSelected ? '#1d4ed8' : '#475569',
                    fontSize: '0.75rem',
                    fontWeight: isSelected ? 700 : 500,
                    cursor: 'pointer',
                    textAlign: 'center',
                  }}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
          {dateFilter.selectedValue === 'custom' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '10px', border: '1px solid #e2e8f0', marginTop: '0.25rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>Start Date</label>
                <input
                  type="date"
                  value={dateFilter.customStartDate || ''}
                  onChange={(e) => dateFilter.onCustomStartDateChange?.(e.target.value)}
                  style={{ width: '100%', padding: '0.45rem 0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.78rem', color: '#1e293b', backgroundColor: '#ffffff', boxSizing: 'border-box' }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.68rem', fontWeight: 600, color: '#64748b', marginBottom: '0.25rem' }}>End Date</label>
                <input
                  type="date"
                  value={dateFilter.customEndDate || ''}
                  onChange={(e) => dateFilter.onCustomEndDateChange?.(e.target.value)}
                  style={{ width: '100%', padding: '0.45rem 0.55rem', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.78rem', color: '#1e293b', backgroundColor: '#ffffff', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {filterOptions.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Filter by status
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {filterOptions.map((opt) => {
              const isSelected = selectedFilter === opt.value || (!selectedFilter && (opt.value === '' || opt.value === 'all'));
              return (
                <div
                  key={opt.value}
                  onClick={() => onFilterChange?.(opt.value)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '10px',
                    border: isSelected ? '1.5px solid #2563eb' : '1px solid #e2e8f0',
                    backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{ width: '16px', height: '16px', borderRadius: '50%', border: isSelected ? '4.5px solid #2563eb' : '2px solid #cbd5e1', backgroundColor: '#ffffff', boxSizing: 'border-box' }} />
                    <span style={{ fontSize: '0.82rem', fontWeight: isSelected ? 700 : 500, color: isSelected ? '#1d4ed8' : '#1e293b' }}>{opt.label}</span>
                  </div>
                  {typeof opt.count === 'number' && (
                    <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '1px 7px', borderRadius: '10px', backgroundColor: isSelected ? '#dbeafe' : '#f1f5f9', color: isSelected ? '#1e40af' : '#64748b' }}>
                      {opt.count}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {customFiltersContent}

      <button
        type="button"
        onClick={onClose}
        style={{
          marginTop: '0.25rem',
          width: '100%',
          padding: '0.75rem',
          borderRadius: '12px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          fontSize: '0.85rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(37, 99, 235, 0.25)',
        }}
      >
        Apply Filters
      </button>
    </div>
  </MobileBottomBanner>
);
