import React from 'react';
import { DataTable, Input } from '@geeksman/core-ui';

type NullableString = string | { String: string; Valid: boolean } | null;

interface HubInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  variant_name?: string;
  on_hand_quantity: number;
  reserved_quantity: number;
  pass_available_quantity: number;
  fail_available_quantity: number;
  incoming_quantity: number;
}

interface HubInventoryListDesktopProps {
  data: HubInventoryRow[];
  total: number;
  loading: boolean;
  searchFilter: string;
  setSearchFilter: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
}

export const HubInventoryListDesktop: React.FC<HubInventoryListDesktopProps> = ({
  data,
  total,
  loading,
  searchFilter,
  setSearchFilter,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  fetchData,
}) => {
  const formatNullableString = (val: NullableString): string => {
    if (!val) return '-';
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return '-';
      return val.String || '-';
    }
    return val;
  };

  const columns = [
    {
      key: 'variant_name',
      label: 'Product Name',
      sortable: true,
      render: (val: string, row: HubInventoryRow) => row.variant_name || '-'
    },
    {
      key: 'sku_code',
      label: 'SKU Code',
      sortable: true,
      render: (val: NullableString) => formatNullableString(val)
    },
    {
      key: 'on_hand_quantity',
      label: 'On Hand',
      align: 'right' as const,
      render: (val: number) => <span style={{ fontWeight: 600 }}>{val}</span>
    },
    {
      key: 'reserved_quantity',
      label: 'Reserved',
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#ca8a04', fontWeight: 600 }}>{val}</span>
    },
    {
      key: 'pass_available_quantity',
      label: 'Pass Available',
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#16a34a', fontWeight: 600 }}>{val}</span>
    },
    {
      key: 'fail_available_quantity',
      label: 'Fail Available',
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#dc2626', fontWeight: 600 }}>{val}</span>
    },
    {
      key: 'incoming_quantity',
      label: 'Incoming',
      align: 'right' as const,
      render: (val: number) => <span style={{ color: '#6366f1', fontWeight: 600 }}>{val}</span>
    }
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Hub Inventory</h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
          Aggregated hub-level stock positions by SKU with pass, fail, reserved, and incoming quantities.
        </p>
      </div>

      <div style={{ marginBottom: '1rem', maxWidth: '320px' }}>
        <Input
          value={searchFilter}
          onChange={(e) => setSearchFilter(e.target.value)}
          placeholder="Filter by SKU or Product Name"
        />
      </div>

      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '1.5rem' }}>
        <DataTable
          columns={columns}
          data={data}
          searchVal=""
          setSearchVal={() => {}}
          pageSize={pageSize}
          setPageSize={setPageSize}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          totalItems={total}
          loading={loading}
          onRefresh={fetchData}
          hideFilterRow
          hideAutoActionColumn
        />
      </div>
    </div>
  );
};
