import React from 'react';
import { DataTable, Button, Input } from '@geeksman/core-ui';

interface Pricelist {
  id: number;
  pricelist_code: string;
  name: string;
  type: string;
  company_id: number;
  currency_id: number;
  is_default: boolean;
  is_active: boolean;
  priority: number;
  valid_from: { Time: string; Valid: boolean } | string | null;
  valid_to: { Time: string; Valid: boolean } | string | null;
}

interface PricelistListDesktopProps {
  data: Pricelist[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onOpenCreateModal: () => void;
  onRowClick: (row: Pricelist) => void;
}

export const PricelistListDesktop: React.FC<PricelistListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  onOpenCreateModal,
  onRowClick
}) => {
  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_val: any, _row: any, idx: number) => (currentPage - 1) * pageSize + idx + 1
    },
    { key: 'pricelist_code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type' },
    {
      key: 'is_default',
      label: 'Default',
      render: (val: any) => (val ? 'Yes' : 'No')
    },
    {
      key: 'is_active',
      label: 'Active',
      render: (val: any) => (val ? 'Yes' : 'No')
    },
    { key: 'priority', label: 'Priority' }
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>Pricelists (Desktop)</h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>Manage rule-based customer/vendor pricing engines</p>
        </div>
        <Button onClick={onOpenCreateModal} variant="primary">
          Create Pricelist
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1 }}>
          <Input
            placeholder="Search pricelists..."
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>
      </div>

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
        onRowClick={onRowClick}
      />
    </div>
  );
};
