import React from 'react';
import { Button, DataTable } from '@geeksman/core-ui';

interface InventoryItem {
  id: number;
  external_variant_id: number;
  external_source: string;
  sku_code: { String: string; Valid: boolean } | string | null;
  barcode: { String: string; Valid: boolean } | string | null;
  is_batch_tracking_enabled: boolean;
  is_serial_tracking_enabled: boolean;
  is_expiry_enabled: boolean;
  status: string;
}

interface ItemListDesktopProps {
  data: InventoryItem[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  handleSyncCatalogue: () => void;
  syncing: boolean;
  onRegisterItem: () => void;
  onItemClick: (item: any) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
}

export const ItemListDesktop: React.FC<ItemListDesktopProps> = ({
  data,
  total,
  loading,
  searchVal,
  setSearchVal,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  fetchData,
  handleSyncCatalogue,
  syncing,
  onRegisterItem,
  onItemClick,
  columnFilters,
  setColumnFilters,
}) => {
  const getSkuString = (sku: any) => {
    if (sku === null || sku === undefined || sku === '') return '-';
    if (typeof sku === 'object' && 'Valid' in sku) {
      if (!sku.Valid) return '-';
      return sku.String || '-';
    }
    if (typeof sku === 'object' && 'String' in sku) {
      return sku.String || '-';
    }
    return String(sku);
  };

  const columns = [
    {
      key: 'serial_no',
      label: 'S.No.',
      width: '60px',
      render: (_: any, __: any, index: number) => {
        return (currentPage - 1) * pageSize + index + 1;
      }
    },
    {
      key: 'variant_image',
      label: 'Image',
      width: '80px',
      render: (_: any, row: any) => {
        if (row.image_path) {
          return (
            <img
              src={row.image_path}
              alt={row.variant_name || 'Item'}
              style={{ width: '40px', height: '40px', borderRadius: '6px', objectFit: 'contain', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc' }}
            />
          );
        }
        return (
          <div style={{ width: '40px', height: '40px', borderRadius: '6px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
              <circle cx="8.5" cy="8.5" r="1.5" />
              <polyline points="21 15 16 10 5 21" />
            </svg>
          </div>
        );
      }
    },
    {
      key: 'variant_name',
      label: 'Product Name',
      sortable: true,
      render: (val: any) => val || 'Unnamed Variant'
    },
    { key: 'external_source', label: 'Source' },
    {
      key: 'sku_code',
      label: 'SKU Code',
      filterType: 'text' as const,
      filterPlaceholder: 'Search SKU...',
      sortable: true,
      render: (val: any) => getSkuString(val)
    },
    {
      key: 'barcode',
      label: 'Barcode',
      filterType: 'text' as const,
      filterPlaceholder: 'Search Barcode...',
      sortable: true,
      render: (val: any) => getSkuString(val)
    },
    {
      key: 'on_hand_quantity',
      label: 'Stock Quantity',
      sortable: true,
      render: (val: any) => {
        return (
          <span style={{ fontWeight: 700, color: '#2563eb' }}>
            {val !== undefined ? val : 0}
          </span>
        );
      }
    },
    {
      key: 'tracking',
      label: 'Tracking Capabilities',
      render: (_: any, row: InventoryItem) => {
        const caps = [];
        if (row.is_batch_tracking_enabled) caps.push('Batch');
        if (row.is_serial_tracking_enabled) caps.push('Serial');
        if (row.is_expiry_enabled) caps.push('Expiry Control');
        return (
          <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
            {caps.map(c => (
              <span key={c} style={{
                fontSize: '0.75rem',
                backgroundColor: '#ede9fe',
                color: '#5b21b6',
                padding: '2px 6px',
                borderRadius: '4px',
                fontWeight: 500
              }}>{c}</span>
            ))}
            {caps.length === 0 && <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>None (Simple Stock)</span>}
          </div>
        );
      }
    },
    {
      key: 'status',
      label: 'Status',
      render: (val: string) => (
        <span style={{
          color: val === 'active' ? '#16a34a' : '#dc2626',
          fontWeight: 600,
          fontSize: '0.85rem'
        }}>
          {val}
        </span>
      )
    }
  ];

  return (
    <div style={{ padding: '0.5rem 0', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={data}
          searchVal={searchVal}
          setSearchVal={setSearchVal}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          loading={loading}
          onRefresh={fetchData}
          onRowClick={onItemClick}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          actionButton={
            <div style={{ display: 'flex', gap: '8px' }}>
              <Button variant="secondary" onClick={handleSyncCatalogue} disabled={syncing}>
                {syncing ? 'Syncing...' : 'Sync from Catalogue'}
              </Button>
              <Button variant="primary" onClick={onRegisterItem}>+ Register Inventory Item</Button>
            </div>
          }
        />
      </div>
    </div>
  );
};
