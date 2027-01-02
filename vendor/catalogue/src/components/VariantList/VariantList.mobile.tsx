import React, { useState } from 'react';
import { VariantItem } from './VariantList';
import { Button } from '@geeksman/core-ui';
import { VariantMobileCard } from './VariantMobileCard';
import { VariantMobileFilterDrawer } from './VariantMobileFilterDrawer';
import { VariantMobileSearchBar } from './VariantMobileSearchBar';

interface VariantListMobileProps {
  variants: VariantItem[];
  loading: boolean;
  error: string;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedProduct?: string;
  setSelectedProduct?: (val: string) => void;
  selectedAttribute?: string;
  setSelectedAttribute?: (val: string) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  totalItems: number;
  onRefresh: () => void;
  onResetFilters?: () => void;
  onDeleteVariant: (id: string) => Promise<void>;
  productsList: { id: string; name: string }[];
  attributesList: any[];
  onCreateAttribute: (name: string, description: string, values: string[]) => Promise<void>;
  onUpdateAttribute: (id: number, name: string, description: string) => Promise<void>;
  onDeleteAttribute: (id: number) => Promise<void>;
  onCreateAttributeValue: (attributeId: number, value: string) => Promise<void>;
  onDeleteAttributeValue: (id: number) => Promise<void>;
  activeTab: 'variants' | 'attributes';
  setActiveTab: (tab: 'variants' | 'attributes') => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  onNavigate: (path: string) => void;
}

export const VariantListMobile: React.FC<VariantListMobileProps> = ({
  variants,
  loading,
  searchQuery,
  setSearchQuery,
  selectedProduct = '',
  setSelectedProduct,
  selectedAttribute = '',
  setSelectedAttribute,
  pageSize,
  setPageSize,
  totalItems,
  onResetFilters,
  productsList,
  attributesList,
  onNavigate,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const hasActiveFilters = Boolean(selectedProduct || selectedAttribute || searchQuery);

  const handleReset = () => {
    if (onResetFilters) onResetFilters();
    else {
      setSearchQuery('');
      if (setSelectedProduct) setSelectedProduct('');
      if (setSelectedAttribute) setSelectedAttribute('');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', paddingBottom: '5rem', position: 'relative' }}>
      <VariantMobileSearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        hasActiveFilters={hasActiveFilters}
        onOpenFilters={() => setFiltersOpen(true)}
        onResetFilters={handleReset}
        visibleCount={variants.length}
        totalCount={totalItems || variants.length}
      />

          {/* Filter Bottom Sheet Drawer */}
          <VariantMobileFilterDrawer
            isOpen={filtersOpen}
            onClose={() => setFiltersOpen(false)}
            selectedProduct={selectedProduct}
            setSelectedProduct={setSelectedProduct}
            selectedAttribute={selectedAttribute}
            setSelectedAttribute={setSelectedAttribute}
            productsList={productsList}
            attributesList={attributesList}
            onReset={() => {
              if (onResetFilters) {
                onResetFilters();
              } else {
                setSearchQuery('');
                if (setSelectedProduct) setSelectedProduct('');
                if (setSelectedAttribute) setSelectedAttribute('');
              }
            }}
          />

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ height: '84px', borderRadius: '14px', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)' }} />
              <div style={{ height: '84px', borderRadius: '14px', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)' }} />
            </div>
          )}

          {/* Variants Card List */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {variants.map((v) => (
              <VariantMobileCard
                key={v.id}
                variant={v}
                onSelect={() => onNavigate(`/variants/${v.id}${window.location.search}`)}
              />
            ))}
          </div>

          {/* Load More Button */}
          {Boolean(totalItems && variants.length < totalItems) && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
              <Button
                variant="secondary"
                onClick={() => setPageSize((pageSize || variants.length || 10) + 20)}
                style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600 }}
              >
                Load More Variants ({totalItems ? totalItems - variants.length : 0} remaining)
              </Button>
            </div>
          )}

      {/* Floating Action Button (FAB) for Variant Creation */}
      <button
        onClick={() => onNavigate(`/variants/new${window.location.search}`)}
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '28px',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          border: 'none',
          fontSize: '1.75rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          cursor: 'pointer',
          zIndex: 100,
          transition: 'transform 0.15s ease',
        }}
        title="Add New Variant"
      >
        +
      </button>
    </div>
  );
};
