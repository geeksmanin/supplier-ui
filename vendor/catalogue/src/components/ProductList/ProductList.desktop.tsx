import React, { useState } from 'react';
import { RotateCw } from 'lucide-react';
import { ALL_COLUMNS } from './ProductList.types';
import type { Product, Variant, ProductListDesktopProps } from './ProductList.types';
import { Button, DataTable, Column, ImportWizard, ImageThumbnailWithZoom, Product3DIcon, resolveMediaUrl } from '@geeksman/core-ui';
import { FilterIcon, ColumnsIcon } from '@geeksman/core-ui';
import { MaxxSyncButton } from '../MaxxSyncButton';
import { ProductRowActions } from './ProductRowActions';
import { ProductCreateForm } from './ProductCreateForm';

export const ProductListDesktop: React.FC<ProductListDesktopProps> = (props) => {
  const {
    products, searchQuery, setSearchQuery,
    pageSize, setPageSize, currentPage, setCurrentPage,
    onDeleteProduct, onRefresh, onExportAll,
    totalItems, columnFilters, setColumnFilters, onNavigate, createForm,
    filterOptions, loading,
  } = props;
  const { handleOpenCreate, handleOpenEdit, handleOpenDetail } = createForm;

  const [isImportOpen, setIsImportOpen] = useState(false);
  const [uiFlags, setUiFlags] = useState({ showFilters: true, showColumnDropdown: false });
  const { showFilters, showColumnDropdown } = uiFlags;
  const setShowFilters = (v: boolean) => setUiFlags((prev) => ({ ...prev, showFilters: v }));
  const setShowColumnDropdown = (v: boolean) => setUiFlags((prev) => ({ ...prev, showColumnDropdown: v }));
  const [visibleColumns, setVisibleColumns] = useState<string[]>([
    'index',
    'image',
    'name',
    'skuCode',
    'brand',
    'category',
    'group',
    'tags',
    'status',
    'action'
  ]);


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
          style={{ color: '#2563eb', cursor: 'pointer', fontWeight: 500, lineHeight: 1.4, display: 'inline-block' }}
          onClick={() => handleOpenDetail(product)}
        >
          {val}
        </span>
      )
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
            color: '#2563eb',
            wordBreak: 'break-word',
            overflowWrap: 'anywhere',
            display: 'inline-block',
            maxWidth: '100%',
            whiteSpace: 'normal',
            cursor: 'pointer',
          }}
          onClick={() => handleOpenDetail(product)}
        >
          {val || <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>-</span>}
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
          {val.map(t => (
            <span key={t} style={{
              padding: '0.1rem 0.4rem',
              backgroundColor: 'var(--bg-tertiary)',
              borderRadius: 'var(--radius-sm)',
              fontSize: '0.75rem',
              color: 'var(--text-secondary)'
            }}>{t}</span>
          ))}
        </div>
      )
    },
    {
      key: 'status',
      label: 'Status',
      align: 'center',
      width: '90px',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'Active' },
        { label: 'Inactive', value: 'Inactive' }
      ],
      render: (_, product) => (
        <span style={{
          padding: '0.15rem 0.5rem',
          backgroundColor: product.isActive ? '#ecfdf5' : '#f3f4f6',
          color: product.isActive ? '#059669' : '#4b5563',
          borderRadius: '12px',
          fontSize: '0.75rem',
          fontWeight: 600
        }}>
          {product.isActive ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      key: 'action',
      label: 'Actions',
      align: 'center',
      width: '80px',
      render: (_, product) => (
        <ProductRowActions
          product={product}
          onView={() => handleOpenDetail(product)}
          onEdit={() => handleOpenEdit(product)}
          onDelete={() => onDeleteProduct(product.id)}
        />
      ),
    }
  ];
  const activeColumns = columns.filter(col => visibleColumns.includes(col.key));

  return (
    <div style={{ padding: '1rem 2.5rem', fontFamily: 'Inter, system-ui, -apple-system, sans-serif', backgroundColor: '#ffffff', minHeight: '100vh', display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left' }}>
      {/* Compact Page Header + Action Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '0.75rem' }}>
        {/* Compact Horizontal Toolbar */}
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%', justifyContent: 'flex-end' }}>
          {/* Search box */}
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              padding: '0.4rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              fontSize: '0.85rem',
              outline: 'none',
              width: '200px',
            }}
          />
          
          {/* Filter button */}
          <button
            type="button"
            onClick={() => setShowFilters(!showFilters)}
            style={{
              padding: '0.4rem 0.75rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              backgroundColor: showFilters ? '#eff6ff' : '#ffffff',
              color: showFilters ? '#2563eb' : '#4b5563',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <FilterIcon size={14} />
            Filter
          </button>

          {/* Columns button */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setShowColumnDropdown(!showColumnDropdown)}
              style={{
                padding: '0.4rem 0.75rem',
                border: '1px solid #cbd5e1',
                borderRadius: '6px',
                backgroundColor: '#ffffff',
                color: '#4b5563',
                fontSize: '0.85rem',
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
              }}
            >
              <ColumnsIcon size={14} />
              Columns
            </button>
            {showColumnDropdown && (
              <div 
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '4px',
                  backgroundColor: '#ffffff',
                  border: '1px solid #cbd5e1',
                  borderRadius: '6px',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  zIndex: 1000,
                  padding: '0.5rem',
                  minWidth: '160px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
                onMouseLeave={() => setShowColumnDropdown(false)}
              >
                {ALL_COLUMNS.map(col => (
                  <label key={col.key} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#374151', cursor: 'pointer', padding: '2px 4px' }}>
                    <input
                      type="checkbox"
                      checked={visibleColumns.includes(col.key)}
                      onChange={() => {
                        if (visibleColumns.includes(col.key)) {
                          setVisibleColumns(visibleColumns.filter(k => k !== col.key));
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

          {/* Refresh button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            style={{
              padding: '0.45rem 0.65rem',
              border: '1px solid #cbd5e1',
              borderRadius: '8px',
              backgroundColor: '#ffffff',
              color: '#475569',
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
              transition: 'all 0.15s ease',
            }}
            title="Refresh Products"
          >
            <RotateCw size={15} className={loading ? 'animate-spin' : ''} />
          </button>

          {/* Import Button */}
          <Button onClick={() => setIsImportOpen(true)} variant="secondary" style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem' }}>Import</Button>

          {/* Create Product button */}
          <Button onClick={handleOpenCreate} variant="primary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' }}>+ Create Product</Button>

          {/* MaxxERP Sync button component */}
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
        hideFilterRow={!showFilters}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        onRowClick={(row) => handleOpenDetail(row)}
      />

      <ImportWizard 
        isOpen={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
        entityType="catalogue" 
        onImportComplete={onRefresh} 
      />

      <style>{`
        @keyframes slideInRight {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>

      <ProductCreateForm {...props} createForm={createForm} />
    </div>
  );
};