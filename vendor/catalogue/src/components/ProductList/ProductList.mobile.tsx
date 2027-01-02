import React from 'react';
import { Button, DataListMobile, Select } from '@geeksman/core-ui';
import { Product } from './ProductList';
import { ProductAvatarThumb } from '../ProductAvatarThumb';

interface ProductListMobileProps {
  products: Product[];
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  selectedBrand: string;
  setSelectedBrand: (val: string) => void;
  selectedCategory: string;
  setSelectedCategory: (val: string) => void;
  selectedGroup: string;
  setSelectedGroup: (val: string) => void;
  selectedTag: string;
  setSelectedTag: (val: string) => void;
  filterOptions: { brands: string[]; categories: string[]; groups: string[]; tags: string[] };
  pageSize?: number;
  setPageSize?: (val: number) => void;
  totalItems?: number;
  brandsList: { id: number; name: string }[];
  categoriesList: { id: number; name: string }[];
  groupsList: { id: number; name: string }[];
  onDeleteProduct: (id: string) => Promise<void>;
  loading?: boolean;
  onRefresh?: () => void;
  onResetFilters?: () => void;
  onNavigate?: (path: string) => void;
}

export const ProductListMobile: React.FC<ProductListMobileProps> = ({
  products,
  searchQuery,
  setSearchQuery,
  selectedBrand,
  setSelectedBrand,
  selectedCategory,
  setSelectedCategory,
  selectedGroup,
  setSelectedGroup,
  selectedTag,
  setSelectedTag,
  filterOptions,
  pageSize,
  setPageSize,
  totalItems,
  brandsList,
  categoriesList,
  groupsList,
  onDeleteProduct,
  loading = false,
  onResetFilters,
  onNavigate,
}) => {
  const goTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = `#${path}`;
    }
  };

  const hasFilters = Boolean(selectedBrand || selectedCategory || selectedGroup || selectedTag);

  return (
    <div style={{ width: '100%', padding: 0 }}>
      <DataListMobile<Product>
        items={products}
        loading={loading}
        searchPlaceholder="Search products by name or SKU..."
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onCreate={() => goTo(`/products/new${window.location.search}`)}
        createButtonLabel="+ Product"
        keyExtractor={(p) => p.id}
        customFiltersContent={
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', padding: '0.5rem 0' }}>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Brand</label>
              <Select
                value={selectedBrand}
                onChange={(val) => setSelectedBrand(String(val || ''))}
                placeholder="All Brands"
                options={[
                  { value: '', label: 'All Brands' },
                  ...(brandsList.length > 0 ? brandsList.map((b) => ({ value: b.name, label: b.name })) : filterOptions.brands.map((b) => ({ value: b, label: b }))),
                ]}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Category</label>
              <Select
                value={selectedCategory}
                onChange={(val) => setSelectedCategory(String(val || ''))}
                placeholder="All Categories"
                options={[
                  { value: '', label: 'All Categories' },
                  ...(categoriesList.length > 0 ? categoriesList.map((c) => ({ value: c.name, label: c.name })) : filterOptions.categories.map((c) => ({ value: c, label: c }))),
                ]}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Group</label>
              <Select
                value={selectedGroup}
                onChange={(val) => setSelectedGroup(String(val || ''))}
                placeholder="All Groups"
                options={[
                  { value: '', label: 'All Groups' },
                  ...(groupsList.length > 0 ? groupsList.map((g) => ({ value: g.name, label: g.name })) : filterOptions.groups.map((g) => ({ value: g, label: g }))),
                ]}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary)', marginBottom: '0.3rem' }}>Tag</label>
              <Select
                value={selectedTag}
                onChange={(val) => setSelectedTag(String(val || ''))}
                placeholder="All Tags"
                options={[{ value: '', label: 'All Tags' }, ...filterOptions.tags.map((t) => ({ value: t, label: t }))]}
              />
            </div>
            {hasFilters && onResetFilters && (
              <Button variant="ghost" onClick={onResetFilters}>Reset Filters</Button>
            )}
          </div>
        }
        cardProps={(p) => {
          const sku = p.skuCode || (p.variants && p.variants[0] ? p.variants[0].sku : 'SKU-N/A');
          const price = p.salePrice ? p.salePrice.toLocaleString('en-IN') : (p.variants && p.variants[0] ? p.variants[0].price : '0');
          const firstImg = (p.imagePaths && p.imagePaths[0]) || (p.variants?.find((v) => v.imagePaths?.length)?.imagePaths?.[0]) || '';
          return {
            title: p.name,
            subtitle: [p.brand, p.category, sku].filter(Boolean).join(' • '),
            avatarIcon: firstImg ? <ProductAvatarThumb src={firstImg} name={p.name} size={40} zoomSize={190} /> : undefined,
            footerRight: `₹${price}`,
            badge: p.variants && p.variants.length > 1 ? { label: `${p.variants.length} Variants`, color: 'var(--color-text-secondary)', bg: 'var(--color-bg-subtle)' } : undefined,
          };
        }}
        detailConfig={(p) => ({
          title: p.name,
          subtitle: [p.brand, p.category].filter(Boolean).join(' • ') || 'Product',
          sections: [
            {
              title: 'Product Details',
              properties: [
                { label: 'SKU', value: p.skuCode || (p.variants?.[0]?.sku ?? 'N/A') },
                { label: 'Brand', value: p.brand || '—' },
                { label: 'Category', value: p.category || '—' },
                { label: 'Group', value: p.group || '—' },
                { label: 'Sale Price', value: `₹${p.salePrice ? p.salePrice.toLocaleString('en-IN') : (p.variants?.[0]?.price ?? '0')}` },
                { label: 'Variants', value: String(p.variants?.length || 0) },
              ],
            },
          ],
          actions: [
            { label: 'Edit Product', onClick: () => goTo(`/products/${p.id}/edit${window.location.search}`), variant: 'primary' },
            { label: 'Add Variant', onClick: () => goTo(`/variants?productId=${p.id}&create=true`), variant: 'secondary' },
            { label: 'Delete', onClick: () => { void onDeleteProduct(p.id); }, variant: 'danger' },
          ],
        })}
        pagination={
          totalItems
            ? {
                currentPage: 1,
                totalCount: totalItems,
                hasMore: products.length < totalItems,
                onLoadMore: () => {
                  if (setPageSize && totalItems && products.length < totalItems) {
                    setPageSize((pageSize || products.length || 10) + 20);
                  }
                },
              }
            : undefined
        }
      />
    </div>
  );
};
