import React from 'react';
import { SearchIcon, FilterIcon } from '../../icons';
import type { DataListDateFilterConfig, DataListFilterOption } from './DataListMobile.types';
import { DEFAULT_DATE_PRESETS } from './DataListFilterBanner';

export interface DataListSearchHeaderProps {
  searchPlaceholder: string;
  searchValue: string;
  onSearchChange?: (query: string) => void;
  filterOptions: DataListFilterOption[];
  selectedFilter?: string;
  onFilterChange?: (value: string) => void;
  dateFilter?: DataListDateFilterConfig;
  hasActiveFilter: boolean;
  hasActiveStatusFilter: boolean;
  hasActiveDateFilter: boolean;
  activeOption?: DataListFilterOption;
  onOpenFilterBanner: () => void;
}

export const DataListSearchHeader: React.FC<DataListSearchHeaderProps> = ({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  filterOptions,
  selectedFilter,
  onFilterChange,
  dateFilter,
  hasActiveFilter,
  hasActiveStatusFilter,
  hasActiveDateFilter,
  activeOption,
  onOpenFilterBanner,
}) => (
  <div style={{
    position: 'sticky',
    top: 0,
    zIndex: 15,
    backgroundColor: '#FFFFFF',
    borderBottom: '1px solid #F0F2F5',
    padding: '8px 12px 8px 12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  }}>
    {(onSearchChange || filterOptions.length > 0) && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        {onSearchChange && (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#F0F2F5', borderRadius: '24px', padding: '7px 12px' }}>
            <SearchIcon size={15} color="#667781" strokeWidth={2.3} />
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              style={{ flex: 1, border: 'none', outline: 'none', fontSize: '14px', color: '#111B21', backgroundColor: 'transparent', padding: 0 }}
            />
            {searchValue && (
              <button type="button" onClick={() => onSearchChange('')} style={{ border: 'none', background: 'transparent', color: '#667781', cursor: 'pointer', fontSize: '0.8rem', padding: '0 2px' }}>
                ✕
              </button>
            )}
          </div>
        )}

        {filterOptions.length > 0 && (
          <button
            type="button"
            aria-label="Filter records"
            onClick={onOpenFilterBanner}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '36px',
              height: '36px',
              borderRadius: '50%',
              backgroundColor: hasActiveFilter ? '#E7FCE3' : '#F0F2F5',
              border: 'none',
              color: hasActiveFilter ? '#008069' : '#54656F',
              cursor: 'pointer',
              flexShrink: 0,
              position: 'relative',
            }}
          >
            <FilterIcon size={16} strokeWidth={2.2} />
            {hasActiveFilter && (
              <span style={{ position: 'absolute', top: '5px', right: '5px', width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#008069' }} />
            )}
          </button>
        )}
      </div>
    )}

    {filterOptions.length > 0 && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflowX: 'auto', scrollbarWidth: 'none', WebkitOverflowScrolling: 'touch', paddingBottom: '2px' }}>
        {filterOptions.map((opt) => {
          const isSelected = selectedFilter === opt.value || (!selectedFilter && (opt.value === '' || opt.value === 'all'));
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onFilterChange?.(opt.value)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '5px 12px',
                borderRadius: '16px',
                border: 'none',
                backgroundColor: isSelected ? '#E7FCE3' : '#F0F2F5',
                color: isSelected ? '#008069' : '#54656F',
                fontSize: '12.5px',
                fontWeight: isSelected ? 700 : 500,
                whiteSpace: 'nowrap',
                flexShrink: 0,
                cursor: 'pointer',
              }}
            >
              <span>{opt.label}</span>
              {typeof opt.count === 'number' && (
                <span style={{ fontSize: '11px', fontWeight: 700, padding: '1px 6px', borderRadius: '10px', backgroundColor: isSelected ? '#008069' : '#D1D5DB', color: isSelected ? '#FFFFFF' : '#374151', lineHeight: 1.15 }}>
                  {opt.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    )}

    {((hasActiveStatusFilter && activeOption) || hasActiveDateFilter) && (
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
        {hasActiveStatusFilter && activeOption && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.25rem 0.65rem', borderRadius: '20px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', fontSize: '0.72rem', fontWeight: 600, color: '#1d4ed8' }}>
            <span>Status: <strong>{activeOption.label}</strong></span>
            <button type="button" onClick={() => onFilterChange?.('')} style={{ border: 'none', background: 'none', color: '#1d4ed8', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', fontSize: '0.75rem', fontWeight: 800 }}>
              ✕
            </button>
          </div>
        )}
        {hasActiveDateFilter && (
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.25rem 0.65rem', borderRadius: '20px', backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', fontSize: '0.72rem', fontWeight: 600, color: '#15803d' }}>
            <span>
              Date:{' '}
              <strong>
                {dateFilter?.selectedValue === 'custom'
                  ? (dateFilter.customStartDate && dateFilter.customEndDate ? `${dateFilter.customStartDate} to ${dateFilter.customEndDate}` : 'Custom')
                  : (DEFAULT_DATE_PRESETS.find(p => p.value === dateFilter?.selectedValue)?.label || dateFilter?.selectedValue)}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                dateFilter?.onChange?.('');
                dateFilter?.onCustomStartDateChange?.('');
                dateFilter?.onCustomEndDateChange?.('');
              }}
              style={{ border: 'none', background: 'none', color: '#15803d', cursor: 'pointer', padding: 0, display: 'flex', alignItems: 'center', fontSize: '0.75rem', fontWeight: 800 }}
            >
              ✕
            </button>
          </div>
        )}
      </div>
    )}
  </div>
);
