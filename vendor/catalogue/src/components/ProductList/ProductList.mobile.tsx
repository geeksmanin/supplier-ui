import React, { useState } from 'react';
import { Button, Select, SearchIcon, RefreshIcon, FilterIcon } from '@geeksman/core-ui';
import { Product } from './ProductList';
import { ProductDetailsDrawerMobile } from './ProductDetailsDrawer.mobile';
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
  onRefresh,
  onResetFilters,
  onNavigate,
}) => {
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedProductForDrawer, setSelectedProductForDrawer] = useState<Product | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const goTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = `#${path}`;
    }
  };

  const hasFilters = Boolean(selectedBrand || selectedCategory || selectedGroup || selectedTag);

  return (
    <div style={{ paddingBottom: '5rem', position: 'relative' }}>
      <div style={{ position: 'sticky', top: 0, zIndex: 10, backgroundColor: 'var(--color-bg-subtle, #f8fafc)', paddingTop: '0.25rem', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1, display: 'flex', alignItems: 'center' }}>
            <SearchIcon size={15} strokeWidth={2.5} style={{ position: 'absolute', left: '12px', color: 'var(--color-text-muted, #94a3b8)', pointerEvents: 'none' }} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by name or SKU..."
              style={{
                width: '100%',
                padding: '0.65rem 2.25rem',
                borderRadius: '12px',
                border: '1px solid var(--color-border, #cbd5e1)',
                fontSize: '0.85rem',
                outline: 'none',
                backgroundColor: 'var(--color-surface, #ffffff)',
                color: 'var(--color-text-primary, #0f172a)',
                boxSizing: 'border-box',
              }}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={{ position: 'absolute', right: '10px', border: 'none', background: 'none', color: 'var(--color-text-muted, #94a3b8)', cursor: 'pointer', fontSize: '0.8rem', padding: 0 }}
              >
                ✕
              </button>
            )}
          </div>

          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={loading}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '40px',
                height: '40px',
                borderRadius: '12px',
                border: '1px solid var(--color-border, #cbd5e1)',
                backgroundColor: 'var(--color-surface, #ffffff)',
                color: 'var(--color-text-secondary, #475569)',
                cursor: loading ? 'not-allowed' : 'pointer',
                flexShrink: 0,
              }}
              title="Refresh Products"
            >
              <RefreshIcon size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          )}

          <button
            onClick={() => setFiltersOpen(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: '12px',
              border: hasFilters ? '1px solid var(--color-primary, #2563eb)' : '1px solid var(--color-border, #cbd5e1)',
              backgroundColor: hasFilters ? 'var(--color-primary-bg, #eff6ff)' : 'var(--color-surface, #ffffff)',
              color: hasFilters ? 'var(--color-primary, #2563eb)' : 'var(--color-text-secondary, #475569)',
              cursor: 'pointer',
              flexShrink: 0,
              position: 'relative',
            }}
            title="Filter Options"
          >
            <FilterIcon size={18} strokeWidth={2} />
            {hasFilters && (
              <span style={{ position: 'absolute', top: '6px', right: '6px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--color-primary, #2563eb)' }} />
            )}
          </button>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)', fontWeight: 600 }}>
          <span>Showing {products.length} of {totalItems || products.length} Products</span>
          {(hasFilters || searchQuery) && (
            <span
              style={{ color: 'var(--color-primary, #2563eb)', cursor: 'pointer' }}
              onClick={() => {
                if (onResetFilters) {
                  onResetFilters();
                } else {
                  setSelectedBrand('');
                  setSelectedCategory('');
                  setSelectedGroup('');
                  setSelectedTag('');
                  setSearchQuery('');
                }
              }}
            >
              Clear Filters
            </span>
          )}
        </div>
      </div>

      {filtersOpen && (
        <>
          <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(2px)', zIndex: 1000 }} onClick={() => setFiltersOpen(false)} />
          <div
            style={{
              position: 'fixed',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'var(--color-surface, #ffffff)',
              borderRadius: '24px 24px 0 0',
              padding: '1.5rem',
              zIndex: 1001,
              boxShadow: '0 -10px 40px rgba(0,0,0,0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              maxHeight: '80vh',
              overflowY: 'auto',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--color-bg-subtle, #f1f5f9)', paddingBottom: '0.75rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: 'var(--color-text-primary, #0f172a)' }}>Filter Products</h3>
              <button onClick={() => setFiltersOpen(false)} style={{ border: 'none', background: 'none', fontSize: '1.2rem', cursor: 'pointer', color: 'var(--color-text-muted, #64748b)' }}>✕</button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary, #475569)', marginBottom: '0.3rem' }}>Brand</label>
                <Select
                  value={selectedBrand}
                  onChange={(val) => setSelectedBrand(String(val))}
                  placeholder="All Brands"
                  options={[
                    { value: '', label: 'All Brands' },
                    ...(brandsList.length > 0 ? brandsList.map((b) => ({ value: b.name, label: b.name })) : filterOptions.brands.map((b) => ({ value: b, label: b }))),
                  ]}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary, #475569)', marginBottom: '0.3rem' }}>Category</label>
                <Select
                  value={selectedCategory}
                  onChange={(val) => setSelectedCategory(String(val))}
                  placeholder="All Categories"
                  options={[
                    { value: '', label: 'All Categories' },
                    ...(categoriesList.length > 0 ? categoriesList.map((c) => ({ value: c.name, label: c.name })) : filterOptions.categories.map((c) => ({ value: c, label: c }))),
                  ]}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary, #475569)', marginBottom: '0.3rem' }}>Group</label>
                <Select
                  value={selectedGroup}
                  onChange={(val) => setSelectedGroup(String(val))}
                  placeholder="All Groups"
                  options={[
                    { value: '', label: 'All Groups' },
                    ...(groupsList.length > 0 ? groupsList.map((g) => ({ value: g.name, label: g.name })) : filterOptions.groups.map((g) => ({ value: g, label: g }))),
                  ]}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: 'var(--color-text-secondary, #475569)', marginBottom: '0.3rem' }}>Tag</label>
                <Select
                  value={selectedTag}
                  onChange={(val) => setSelectedTag(String(val))}
                  placeholder="All Tags"
                  options={[{ value: '', label: 'All Tags' }, ...filterOptions.tags.map((t) => ({ value: t, label: t }))]}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <Button
                variant="ghost"
                onClick={() => {
                  if (onResetFilters) {
                    onResetFilters();
                  } else {
                    setSelectedBrand('');
                    setSelectedCategory('');
                    setSelectedGroup('');
                    setSelectedTag('');
                    setSearchQuery('');
                  }
                  setFiltersOpen(false);
                }}
                style={{ flex: 1 }}
              >
                Reset
              </Button>
              <Button variant="primary" onClick={() => setFiltersOpen(false)} style={{ flex: 1 }}>
                Apply Filters
              </Button>
            </div>
          </div>
        </>
      )}

      <div>
        {products.length === 0 ? (
          <div style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '2rem' }}>
            No products found matching filters.
          </div>
        ) : (
          products.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                setSelectedProductForDrawer(p);
                setIsDrawerOpen(true);
              }}
              style={{
                backgroundColor: 'var(--color-surface, #ffffff)',
                padding: '1rem',
                borderRadius: '14px',
                marginBottom: '0.75rem',
                border: '1px solid var(--color-border, #e2e8f0)',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', minWidth: 0, flex: 1 }}>
                  <ProductAvatarThumb
                    src={(p.imagePaths && p.imagePaths[0]) || (p.variants?.find((v) => v.imagePaths?.length)?.imagePaths?.[0]) || ''}
                    name={p.name}
                    size={38}
                    testId={`product-avatar-${p.id}`}
                  />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <h3 style={{ margin: '0 0 0.2rem 0', fontSize: '0.98rem', fontWeight: 800, color: 'var(--color-text-primary, #0f172a)' }}>{p.name}</h3>
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', fontSize: '0.75rem', color: 'var(--color-text-muted, #64748b)' }}>
                      {p.brand && <span>Brand: <strong style={{ color: 'var(--color-text-secondary, #334155)' }}>{p.brand}</strong></span>}
                      {p.category && <span>Category: <strong style={{ color: 'var(--color-text-secondary, #334155)' }}>{p.category}</strong></span>}
                    </div>
                  </div>
                </div>
                {p.variants && p.variants.length > 1 && (
                  <span style={{ fontSize: '0.72rem', backgroundColor: 'var(--color-bg-subtle, #f1f5f9)', color: 'var(--color-text-secondary, #334155)', padding: '0.15rem 0.45rem', borderRadius: '4px', fontWeight: 700, flexShrink: 0 }}>
                    {p.variants.length} Variants
                  </span>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.35rem', borderTop: '1px solid var(--color-bg-subtle, #f1f5f9)' }}>
                <span style={{ fontSize: '0.78rem', color: 'var(--color-text-muted, #64748b)', fontFamily: 'monospace' }}>
                  {p.skuCode || (p.variants && p.variants[0] ? p.variants[0].sku : 'SKU-N/A')}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 800, color: 'var(--color-primary, #2563eb)' }}>
                    ₹{p.salePrice ? p.salePrice.toLocaleString('en-IN') : (p.variants && p.variants[0] ? p.variants[0].price : '0')}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted, #94a3b8)' }}>›</span>
                </div>
              </div>
            </div>
          ))
        )}

        {Boolean(totalItems && products.length < totalItems) && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '1rem' }}>
            <Button
              variant="secondary"
              onClick={() => {
                if (setPageSize && totalItems && products.length < totalItems) {
                  setPageSize((pageSize || products.length || 10) + 20);
                }
              }}
              style={{ width: '100%', height: '42px', borderRadius: '12px', fontWeight: 600 }}
            >
              Load More Products ({totalItems ? totalItems - products.length : 0} remaining)
            </Button>
          </div>
        )}
      </div>

      <button
        onClick={() => goTo(`/products/new${window.location.search}`)}
        style={{
          position: 'fixed',
          bottom: '84px',
          right: '20px',
          width: '56px',
          height: '56px',
          borderRadius: '28px',
          backgroundColor: 'var(--color-primary, #2563eb)',
          color: 'var(--color-on-primary, #ffffff)',
          border: 'none',
          fontSize: '1.75rem',
          fontWeight: 700,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 20px -4px rgba(37, 99, 235, 0.45)',
          cursor: 'pointer',
          zIndex: 100,
        }}
        title="Add New Product"
      >
        +
      </button>

      <ProductDetailsDrawerMobile
        product={selectedProductForDrawer}
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setSelectedProductForDrawer(null);
        }}
        onEdit={(p) => {
          setIsDrawerOpen(false);
          goTo(`/products/${p.id}/edit${window.location.search}`);
        }}
        onAddVariant={(p) => {
          setIsDrawerOpen(false);
          goTo(`/variants?productId=${p.id}&create=true`);
        }}
        onDelete={(id) => {
          setIsDrawerOpen(false);
          void onDeleteProduct(id);
        }}
      />
    </div>
  );
};
