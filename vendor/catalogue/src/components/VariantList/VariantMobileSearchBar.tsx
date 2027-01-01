import React from 'react';
import { SearchIcon, FilterIcon } from '@geeksman/core-ui';

export interface VariantMobileSearchBarProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  hasActiveFilters: boolean;
  onOpenFilters: () => void;
  onResetFilters: () => void;
  visibleCount: number;
  totalCount: number;
}

export const VariantMobileSearchBar: React.FC<VariantMobileSearchBarProps> = ({
  searchQuery,
  setSearchQuery,
  hasActiveFilters,
  onOpenFilters,
  onResetFilters,
  visibleCount,
  totalCount,
}) => {
  return (
    <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'var(--color-bg)', paddingTop: '0.25rem', paddingBottom: '0.5rem' }}>
      <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
          <SearchIcon size={15} strokeWidth={2.5} style={{ position: 'absolute', left: '12px', color: 'var(--color-text-muted)', pointerEvents: 'none' }} />
          <input
            type="text"
            placeholder="Search SKU or Variant Name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '0.65rem 2.25rem',
              borderRadius: '12px',
              border: '1px solid var(--color-border)',
              fontSize: '0.85rem',
              outline: 'none',
              backgroundColor: 'var(--color-surface)',
              color: 'var(--color-text-primary)',
              boxSizing: 'border-box',
            }}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={{ position: 'absolute', right: '10px', border: 'none', background: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}
            >
              ✕
            </button>
          )}
        </div>
        <button
          onClick={onOpenFilters}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '40px',
            height: '40px',
            borderRadius: '12px',
            border: hasActiveFilters ? '1px solid var(--color-primary)' : '1px solid var(--color-border)',
            backgroundColor: hasActiveFilters ? 'var(--color-primary-bg)' : 'var(--color-surface)',
            color: hasActiveFilters ? 'var(--color-primary)' : 'var(--color-text-secondary)',
            cursor: 'pointer',
            flexShrink: 0,
            position: 'relative',
          }}
          title="Filter Options"
        >
          <FilterIcon size={18} strokeWidth={2} />
          {hasActiveFilters && (
            <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary)' }} />
          )}
        </button>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
        <span>Showing {visibleCount} of {totalCount} Variants</span>
        {hasActiveFilters && (
          <span style={{ color: 'var(--color-primary)', cursor: 'pointer' }} onClick={onResetFilters}>
            Clear Filters
          </span>
        )}
      </div>
    </div>
  );
};
