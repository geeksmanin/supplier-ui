import React from 'react';
import { VariantItem } from './VariantList';
import { DataListMobile, Select } from '@geeksman/core-ui';
import { ProductAvatarThumb } from '../ProductAvatarThumb';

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
  currentPage,
  totalItems,
  onDeleteVariant,
  productsList,
  attributesList,
  onNavigate,
}) => {
  return (
    <div style={{ width: '100%', padding: 0 }}>
      <DataListMobile<VariantItem>
        items={variants}
        loading={loading}
        searchPlaceholder="Search variants by SKU, barcode, or product..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={() => onNavigate(`/variants/new${window.location.search}`)}
        createButtonLabel="+ Variant"
        keyExtractor={(v) => v.id}
        customFiltersContent={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
            {setSelectedProduct && (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Product</label>
                <Select
                  value={selectedProduct}
                  onChange={(val) => setSelectedProduct(String(val || ''))}
                  options={[{ value: '', label: 'All Products' }, ...productsList.map((p) => ({ value: p.id, label: p.name }))]}
                />
              </div>
            )}
            {setSelectedAttribute && (
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Attribute</label>
                <Select
                  value={selectedAttribute}
                  onChange={(val) => setSelectedAttribute(String(val || ''))}
                  options={[{ value: '', label: 'All Attributes' }, ...attributesList.map((a: { id: number | string; name: string }) => ({ value: String(a.id), label: a.name }))]}
                />
              </div>
            )}
          </div>
        }
        cardProps={(v) => {
          const firstImg = (v.imagePaths && v.imagePaths[0]) || '';
          return {
            title: v.name || v.sku,
            subtitle: `SKU: ${v.sku}`,
            avatarIcon: firstImg ? <ProductAvatarThumb src={firstImg} name={v.name || v.sku} size={40} zoomSize={190} /> : undefined,
            footerRight: `₹${Number(v.salePrice || v.mrp || 0).toLocaleString('en-IN')}`,
          };
        }}
        detailConfig={(v) => ({
          title: v.name || v.sku,
          subtitle: `SKU: ${v.sku}`,
          sections: [
            {
              title: 'Variant Details',
              properties: [
                { label: 'SKU', value: v.sku },
                { label: 'Sale Price', value: `₹${Number(v.salePrice || 0).toLocaleString('en-IN')}` },
                { label: 'MRP', value: v.mrp ? `₹${Number(v.mrp).toLocaleString('en-IN')}` : '—' },
              ],
            },
          ],
          actions: [
            { label: 'View / Edit', onClick: () => onNavigate(`/variants/${v.id}${window.location.search}`), variant: 'primary' },
            { label: 'Delete', onClick: () => { void onDeleteVariant(v.id); }, variant: 'danger' },
          ],
        })}
        pagination={{
          currentPage: currentPage || 1,
          totalCount: totalItems || variants.length,
          hasMore: Boolean(totalItems && variants.length < totalItems),
          onLoadMore: () => setPageSize((pageSize || variants.length || 10) + 20),
        }}
      />
    </div>
  );
};
