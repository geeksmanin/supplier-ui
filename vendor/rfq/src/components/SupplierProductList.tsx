import React from 'react';
import { Button, DataTable, DataListMobile, useMediaQuery, Column, Select, ImportWizard } from '@geeksman/core-ui';
import { useSupplierProductList, type SupplierProduct as Product } from '../hooks/useSupplierProductList';

// ─── Main Component ───────────────────────────────────────────────────────────

export function SupplierProductList() {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    searchParams,
    setSearchParams,
    navigate,
    searchVal,
    pageParam,
    limitParam,
    products,
    totalItems,
    loading,
    isImportOpen,
    setIsImportOpen,
    suppliers,
    selectedVendor,
    setSelectedVendor,
    fetchProducts,
    handleExportAll,
  } = useSupplierProductList();

  // ─── Helpers ────────────────────────────────────────────────────────

  const openCreate = () => {
    navigate(`/purchase/supplier-products/new?${searchParams.toString()}`);
  };

  const openEdit = (product: Product) => {
    navigate(`/purchase/supplier-products/${product.id}/edit?${searchParams.toString()}`);
  };

  const handleSupplierFilter = (val: string) => {
    setSelectedVendor(val);
    setSearchParams((prev) => {
      val ? prev.set('vendor_id', val) : prev.delete('vendor_id');
      prev.set('page', '1');
      return prev;
    });
  };

  // ─── DataTable columns ──────────────────────────────────────────────────────

  const columns: Column<Product>[] = [
    {
      key: 'name',
      label: 'Product Name',
      render: (val, row) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontWeight: 700, color: '#111827', fontSize: '0.9rem' }}>{row.name}</span>
          {row.description && (
            <span style={{ fontSize: '0.75rem', color: '#6b7280', maxWidth: '320px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {row.description}
            </span>
          )}
        </div>
      ),
    },
    {
      key: 'brand_name',
      label: 'Brand',
      render: (val, row) => (
        <span style={{ color: '#374151', fontSize: '0.875rem' }}>{row.brand_name || '—'}</span>
      ),
    },
    {
      key: 'category',
      label: 'Category',
      render: (val, row) => (
        <span style={{
          display: 'inline-block',
          padding: '0.2rem 0.65rem',
          borderRadius: '20px',
          backgroundColor: '#eff6ff',
          color: '#1d4ed8',
          fontSize: '0.78rem',
          fontWeight: 600,
        }}>
          {row.category || '—'}
        </span>
      ),
    },
    {
      key: 'variants',
      label: 'SKUs',
      render: (val, row) => (
        <span style={{
          display: 'inline-block',
          padding: '0.2rem 0.6rem',
          borderRadius: '20px',
          backgroundColor: '#f3f4f6',
          color: '#374151',
          fontSize: '0.78rem',
          fontWeight: 600,
        }}>
          {row.variants?.length || 0} variant{(row.variants?.length || 0) !== 1 ? 's' : ''}
        </span>
      ),
    },
    {
      key: 'is_active',
      label: 'Status',
      render: (val, row) => (
        <span style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.3rem',
          padding: '0.2rem 0.7rem',
          borderRadius: '20px',
          fontSize: '0.78rem',
          fontWeight: 700,
          backgroundColor: row.is_active ? '#d1fae5' : '#fee2e2',
          color: row.is_active ? '#065f46' : '#991b1b',
        }}>
          <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'currentColor', display: 'inline-block' }} />
          {row.is_active ? 'Active' : 'Inactive'}
        </span>
      ),
    },
    {
      key: 'id' as any,
      label: 'Actions',
      render: (val, row) => (
        <button
          onClick={(e) => { e.stopPropagation(); openEdit(row); }}
          style={{
            padding: '0.35rem 0.9rem',
            borderRadius: '8px',
            border: '1.5px solid #e5e7eb',
            background: '#fff',
            color: '#374151',
            fontSize: '0.8rem',
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.borderColor = '#6366f1';
            e.currentTarget.style.color = '#6366f1';
            e.currentTarget.style.background = '#f5f3ff';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.borderColor = '#e5e7eb';
            e.currentTarget.style.color = '#374151';
            e.currentTarget.style.background = '#fff';
          }}
        >
          Edit
        </button>
      ),
    },
  ];

  // ─── JSX ────────────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: isDesktop ? '1rem 2rem' : 0, fontFamily: 'Inter, system-ui, -apple-system, sans-serif', backgroundColor: '#ffffff', minHeight: '100vh' }}>
      <style>{`
        @keyframes slideInRight { from { transform: translateX(100%); } to { transform: translateX(0); } }
        .row-flash-highlight { animation: rowFlash 2s ease; }
        @keyframes rowFlash { 0%,100% { background-color: transparent; } 20%,80% { background-color: #ede9fe; } }
      `}</style>

      {isDesktop && (
      <div style={{ marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem' }}>
        <div style={{ fontSize: '0.75rem', color: '#64748b', marginBottom: '0.25rem', display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
          <span>Purchase</span>
          <span>›</span>
          <span style={{ color: '#0f172a', fontWeight: 700 }}>Supplier Products</span>
        </div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#0f172a', margin: '0 0 0.25rem', letterSpacing: '-0.025em' }}>
          Supplier Products Catalogue
        </h2>
        <p style={{ color: '#64748b', fontSize: '0.85rem', margin: 0 }}>
          View and manage products offered by registered suppliers.
        </p>
      </div>
      )}

      {!isDesktop ? (
        <DataListMobile<Product>
          items={products}
          loading={loading}
          searchPlaceholder="Search supplier products..."
          searchValue={searchVal}
          onSearchChange={(val) =>
            setSearchParams(prev => {
              val ? prev.set('search', val) : prev.delete('search');
              prev.set('page', '1');
              return prev;
            })
          }
          filterOptions={[{ value: '', label: 'All Suppliers' }, ...suppliers.map((s) => ({ value: String(s.value), label: String(s.label) }))]}
          selectedFilter={selectedVendor}
          onFilterChange={handleSupplierFilter}
          onCreate={openCreate}
          createButtonLabel="+ Product"
          keyExtractor={(p) => String(p.id)}
          cardProps={(p) => ({
            title: p.name,
            subtitle: `${p.brand_name || 'No Brand'} • ${p.category || 'Uncategorized'}`,
            footerRight: `${p.variants?.length || 0} SKUs`,
            badge: {
              label: p.is_active ? 'Active' : 'Inactive',
              color: p.is_active ? 'var(--color-success)' : 'var(--color-danger)',
              bg: p.is_active ? 'var(--color-success-bg)' : 'var(--color-danger-bg)',
            },
          })}
          detailConfig={(p) => ({
            title: p.name,
            subtitle: p.brand_name || 'Supplier Product',
            sections: [
              {
                title: 'Product Details',
                properties: [
                  { label: 'Brand', value: p.brand_name || '—' },
                  { label: 'Category', value: p.category || '—' },
                  { label: 'Variants', value: String(p.variants?.length || 0) },
                  { label: 'Status', value: p.is_active ? 'Active' : 'Inactive' },
                  { label: 'Description', value: p.description || '—' },
                ],
              },
            ],
            actions: [
              { label: 'Edit Product', onClick: () => openEdit(p), variant: 'primary' },
            ],
          })}
          pagination={{
            currentPage: pageParam,
            totalPages: Math.max(1, Math.ceil(totalItems / (limitParam || 20))),
            totalCount: totalItems,
            hasMore: products.length < totalItems,
            onLoadMore: () => setSearchParams(prev => { prev.set('limit', String(limitParam + 20)); return prev; }),
          }}
        />
      ) : (
      <DataTable
        columns={columns}
        data={products}
        loading={loading}
        searchVal={searchVal}
        setSearchVal={(val) =>
          setSearchParams(prev => {
            val ? prev.set('search', val) : prev.delete('search');
            prev.set('page', '1');
            return prev;
          })
        }
        searchPlaceholder="Search products by name, brand, or category…"
        pageSize={limitParam}
        setPageSize={(size) => setSearchParams(prev => { prev.set('limit', String(size)); prev.set('page', '1'); return prev; })}
        currentPage={pageParam}
        setCurrentPage={(pg) => setSearchParams(prev => { prev.set('page', String(pg)); return prev; })}
        totalItems={totalItems}
        onExportAll={handleExportAll}
        onRefresh={fetchProducts}
        onRowClick={openEdit}
        filterDropdowns={
          <div style={{ width: '220px' }}>
            <Select
              options={[{ value: '', label: 'All Suppliers' }, ...suppliers]}
              value={selectedVendor}
              onChange={handleSupplierFilter}
              placeholder="Filter by Supplier"
            />
          </div>
        }
        actionButton={
          <div style={{ display: 'flex', gap: '8px' }}>
            <Button onClick={() => setIsImportOpen(true)} variant="secondary">Import</Button>
            <Button onClick={openCreate} variant="primary">+ Create Supplier Product</Button>
          </div>
        }
      />
      )}

      <ImportWizard 
        isOpen={isImportOpen} 
        onClose={() => setIsImportOpen(false)} 
        entityType="rfq" 
        onImportComplete={fetchProducts} 
      />
    </div>
  );
}
