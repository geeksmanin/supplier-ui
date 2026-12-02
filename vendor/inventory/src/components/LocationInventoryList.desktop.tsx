import React from 'react';
import { DataTable, Select, SelectOption } from '@geeksman/core-ui';

type NullableString = string | { String: string; Valid: boolean } | null;
type NullableInt = number | { Int64: number; Valid: boolean } | null;

interface LocationInventoryRow {
  id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  location_id: string;
  passed_quantity: number;
  failed_quantity: number;
}

interface LocationInventoryListDesktopProps {
  data: LocationInventoryRow[];
  total: number;
  loading: boolean;
  pageSize: number;
  setPageSize: (val: number) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  skuFilter: string;
  setSkuFilter: (val: string) => void;
  selectedSkuOptions: SelectOption[];
  variantSelectAsync: {
    url: string;
    searchParam: string;
    params: Record<string, string | number>;
    debounceMs: number;
    minSearchLength: number;
    transform: (resBody: unknown) => SelectOption[];
  };
  locationFilter: string;
  setLocationFilter: (val: string) => void;
  locations: SelectOption[];
  batchNamesById: Record<number, string>;
  fetchData: () => void;
}

export const LocationInventoryListDesktop: React.FC<LocationInventoryListDesktopProps> = ({
  data,
  total,
  loading,
  pageSize,
  setPageSize,
  currentPage,
  setCurrentPage,
  skuFilter,
  setSkuFilter,
  selectedSkuOptions,
  variantSelectAsync,
  locationFilter,
  setLocationFilter,
  locations,
  batchNamesById,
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

  const parseNullableInt = (val: NullableInt): number | null => {
    if (val === null || val === undefined) return null;
    if (typeof val === 'object' && 'Valid' in val) {
      if (!val.Valid) return null;
      return Number(val.Int64);
    }
    return Number(val);
  };

  const resolveLocLabel = (val: string) => {
    const found = locations.find(l => l.value === val);
    return found ? found.label : val;
  };

  const columns = [
    {
      key: 'sku_code',
      label: 'SKU Code',
      sortable: true,
      render: (val: NullableString) => formatNullableString(val)
    },
    {
      key: 'batch_id',
      label: 'Batch',
      render: (val: NullableInt) => {
        const id = parseNullableInt(val);
        if (!id) return '-';
        const name = batchNamesById[id];
        return name || '-';
      }
    },
    {
      key: 'location_id',
      label: 'Location',
      render: (val: string) => resolveLocLabel(val)
    },
    {
      key: 'passed_quantity',
      label: 'Passed Qty',
      align: 'right' as const,
      render: (val: number) => (
        <span style={{ color: '#16a34a', fontWeight: 600 }}>{val}</span>
      )
    },
    {
      key: 'failed_quantity',
      label: 'Failed Qty',
      align: 'right' as const,
      render: (val: number) => (
        <span style={{ color: '#dc2626', fontWeight: 600 }}>{val}</span>
      )
    }
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a', margin: 0 }}>Location Inventory</h1>
        <p style={{ fontSize: '0.875rem', color: '#64748b', marginTop: '0.25rem' }}>
          QC-stage quantities by SKU, batch, and location after goods receipt processing.
        </p>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
        gap: '0.75rem',
        marginBottom: '1rem',
        maxWidth: '960px'
      }}>
        <Select
          value={skuFilter}
          onChange={(val) => setSkuFilter(String(val))}
          async={variantSelectAsync}
          options={selectedSkuOptions}
          placeholder="All SKUs…"
          clearable
        />
        <Select
          value={locationFilter}
          onChange={(val) => setLocationFilter(String(val))}
          options={locations}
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
