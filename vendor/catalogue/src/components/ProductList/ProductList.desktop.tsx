import React, { useState } from 'react';
import {
  Button,
  DataTable,
  Column,
  ImportWizard,
  ImageThumbnailWithZoom,
  Product3DIcon,
  TableRowActions,
  FilterIcon,
  GridIcon,
  RefreshIcon,
} from '@geeksman/core-ui';
import { Product } from './ProductList';
import { MaxxSyncButton } from '../MaxxSyncButton';
import { ProductRowActions } from './ProductRowActions';
import { ProductCreateForm } from './ProductCreateForm';

interface ProductListDesktopProps {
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
  pageSize: number;
  setPageSize: (size: number) => void;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  onDeleteProduct: (id: string) => Promise<void>;
  loading?: boolean;
  onRefresh?: () => void;
  totalItems?: number;
  columnFilters?: Record<string, string>;
  setColumnFilters?: (filters: Record<string, string>) => void;
  onNavigate?: (path: string) => void;
}

const ALL_COLUMNS = [
  { key: 'index', label: '#' },
  { key: 'image', label: 'Image' },
  { key: 'name', label: 'Product Name' },
  { key: 'skuCode', label: 'SKU Code' },
  { key: 'brand', label: 'Brand' },
  { key: 'category', label: 'Category' },
  { key: 'group', label: 'Group' },
  { key: 'tags', label: 'Tags' },
  { key: 'status', label: 'Status' },
  { key: 'action', label: 'Actions' },
];

export const ProductListDesktop: React.FC<ProductListDesktopProps> = ({
  products,
  searchQuery,
  setSearchQuery,
  filterOptions,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  onDeleteProduct,
  loading = false,
  onRefresh,
  totalItems = 0,
  columnFilters,
  setColumnFilters,
  onNavigate,
}) => {
  const [uiState, setUiState] = useState({
    isImportOpen: false,
    showFilters: true,
    showColumnDropdown: false,
  });
  const [visibleColumns, setVisibleColumns] = useState<string[]>(ALL_COLUMNS.map((c) => c.key));

  const goTo = (path: string) => {
    if (onNavigate) {
      onNavigate(path);
    } else {
      window.location.hash = `#${path}`;
    }
  };

  const handleOpenCreate = () => goTo(`/products/new${window.location.search}`);
  const handleOpenDetail = (p: Product) => goTo(`/products/${p.id}${window.location.search}`);
  const handleOpenEdit = (p: Product) => goTo(`/products/${p.id}/edit${window.location.search}`);

  const columns: Column<Product>[] = [
    { key: 'index', label: '#', width: '50px', align: 'center', render: (_, __, idx) => (currentPage - 1) * pageSize + idx + 1 },
    {
      key: 'image',
      label: 'Image',
      width: '64px',
      align: 'center',
      render: (_, product) => {
        const firstImg = (product.imagePaths && product.imagePaths[0]) || (product.variants?.[0]?.imagePaths?.[0]) || '';
        return (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <ImageThumbnailWithZoom
              src={firstImg}
              alt={product.name}
              size={36}
              zoomSize={190}
              fallbackIcon={<Product3DIcon size={28} />}
              onClick={(e) => {
                e.stopPropagation();
                handleOpenDetail(product);
              }}
            />
          </div>
        );
      },
    },
    {
      key: 'name',
      label: 'Product Name',
      sortable: true,
      width: '320px',
      filterType: 'text',
      filterPlaceholder: 'Filter Name...',
      render: (val, product) => (
        <span
          style={{ color: 'var(--color-primary, #2563eb)', cursor: 'pointer', fontWeight: 500, lineHeight: 1.4, display: 'inline-block' }}
          onClick={() => handleOpenDetail(product)}
        >
          {val}
        </span>
      ),
    },
    {
      key: 'skuCode',
      label: 'SKU Code',
      sortable: true,
      width: '160px',
      filterType: 'text',
      render: (val, product) => (
        <span
          style={{
            fontFamily: 'monospace',
            fontWeight: 600,
            color: 'var(--color-primary, #2563eb)',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'normal',
            cursor: 'pointer',
          }}
          onClick={() => handleOpenDetail(product)}
        >
          {val || <span style={{ color: 'var(--color-text-muted, #9ca3af)', fontStyle: 'italic' }}>-</span>}
        </span>
      ),
    },
    { key: 'brand', label: 'Brand', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.brands },
    { key: 'category', label: 'Category', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.categories },
    { key: 'group', label: 'Group', sortable: true, width: '120px', filterType: 'select', filterOptions: filterOptions.groups },
    {
      key: 'tags',
      label: 'Tags',
      width: '120px',
      render: (val: string[]) => (
        <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap' }}>
          {val.map((t) => (
            <span
              key={t}
              style={{
                padding: '0.1rem 0.4rem',
                backgroundColor: 'var(--bg-tertiary)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.75rem',
                color: 'var(--text-secondary)',
              }}
            >
              {t}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '90px',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' },
      ],
      render: (_, product) => (
        <span
          style={{
            padding: '0.15rem 0.5rem',
            backgroundColor: product.isActive ? 'var(--color-success-bg, #ecfdf5)' : 'var(--color-bg-subtle, #f3f4f6)',
            color: product.isActive ? 'var(--color-success, #059669)' : 'var(--color-text-secondary, #4b5563)',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 600,
          }}
        >
          {product.isActive ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '90px',
      render: (_, product) => (
        <TableRowActions
          onView={() => handleOpenDetail(product)}
          onEdit={() => handleOpenEdit(product)}
          onDelete={() => { void onDeleteProduct(product.id); }}
        />
      ),
    },
  ];

  const activeColumns = columns.filter((col) => visibleColumns.includes(col.key));

  return (
    <div style={{ padding: '1rem 2.5rem', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', backgroundColor: 'var(--color-surface, #ffffff)', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid var(--color-bg-subtle, #f1f5f9)', paddingBottom: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%', justifyContent: 'flex-end' }}>
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ padding: '0.4rem 0.75rem', border: '1px solid var(--color-border, #cbd5e1)', borderRadius: '6px', fontSize: '0.85rem', outline: 'none', width: '200px' }}
          />

          <button
            type="button"
            onClick={() => setUiState((s) => ({ ...s, showFilters: !s.showFilters }))}
            style={{
              padding: '0.4rem 0.75rem',
              border: '1px solid var(--color-border, #cbd5e1)',
              borderRadius: '6px',
              backgroundColor: uiState.showFilters ? 'var(--color-primary-bg, #eff6ff)' : 'var(--color-surface, #ffffff)',
              color: uiState.showFilters ? 'var(--color-primary, #2563eb)' : 'var(--color-text-secondary, #4b5563)',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <FilterIcon size={14} strokeWidth={2.5} />
            Filter
          </button>

          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setUiState((s) => ({ ...s, showColumnDropdown: !s.showColumnDropdown }))}
              style={{
                padding: '0.4rem 0.75rem',
                border: '1px solid var(--color-border, #cbd5e1)',
                borderRadius: '6px',
                backgroundColor: 'var(--color-surface, #ffffff)',
                color: 'var(--color-text-secondary, #4b5563)',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <GridIcon size={14} strokeWidth={2.5} />
              Columns
            </button>
            {uiState.showColumnDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  backgroundColor: 'var(--color-surface, #ffffff)',
                  border: '1px solid var(--color-border, #cbd5e1)',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  zIndex: 1000,
                  padding: '0.5rem',
                  minWidth: '160px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
                onMouseLeave={() => setUiState((s) => ({ ...s, showColumnDropdown: false }))}
              >
                {ALL_COLUMNS.map((col) => (
                  <label key={col.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: 'var(--color-text-secondary, #374151)', cursor: 'pointer', padding: '2px 4px' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.includes(col.key)}
                      onChange={() => {
                        if (visibleColumns.includes(col.key)) {
                          setVisibleColumns(visibleColumns.filter((k) => k !== col.key));
                        } else {
                          setVisibleColumns([...visibleColumns, col.key]);
                        }
                      }}
                    />
                    {col.label}
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            style={{
              padding: '0.45rem 0.65rem',
              border: '1px solid var(--color-border, #cbd5e1)',
              borderRadius: '8px',
              backgroundColor: 'var(--color-surface, #ffffff)',
              color: 'var(--color-text-secondary, #475569)',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
            title="Refresh Products"
          >
            <RefreshIcon size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          <Button onClick={() => setUiState((s) => ({ ...s, isImportOpen: true }))} variant="secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>
            Import
          </Button>

          <Button onClick={handleOpenCreate} variant="primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
            + Create Product
          </Button>

          <MaxxSyncButton onSyncTriggered={onRefresh} />
        </div>
      </div>

      <DataTable
        columns={activeColumns}
        data={products}
        searchVal={searchQuery}
        setSearchVal={setSearchQuery}
        searchPlaceholder="Search in catalogue..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={totalItems}
        onExportAll={onExportAll}
        hideSearch={true}
        hideFilterRow={!uiState.showFilters}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={handleOpenDetail}
      />

      <ImportWizard
        isOpen={uiState.isImportOpen}
        onClose={() => setUiState((s) => ({ ...s, isImportOpen: false }))}
        entityType="catalogue"
        onImportComplete={onRefresh}
      />
    </div>
  );
};