import React from 'react';
import { DataTable, Button, Input } from '@geeksman/core-ui';
import type { RFQ } from './RFQList.types';

interface RFQListDesktopProps {
  data: RFQ[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  onOpenCreateModal: () => void;
  onRowClick: (row: RFQ) => void;
  onNavigate?: (path: string) => void;
  onExportAll?: () => Promise<any[]>;
}

export const RFQListDesktop: React.FC<RFQListDesktopProps> = ({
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
  onRowClick,
  onNavigate,
  onExportAll
}) => {
  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_val: any, _row: any, idx: number) => (currentPage - 1) * pageSize + idx + 1
    },
    { key: 'rfq_number', label: 'RFQ Number', sortable: true },
    { key: 'company_id', label: 'Company ID' },
    { key: 'branch_id', label: 'Branch ID' },
    { key: 'requested_by', label: 'Requested By' },
    { key: 'status', label: 'Status' },
    {
      key: 'actions',
      label: 'Actions',
      width: '120px',
      render: (_val: any, row: RFQ) => (
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Button
            variant="secondary"
            onClick={() => onNavigate?.(`/rfqs/${row.id}/edit${window.location.search}`)}
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
          >
            Edit
          </Button>
          <Button
            variant="primary"
            onClick={() => onNavigate?.(`/rfqs/compare/${row.id}${window.location.search}`)}
            style={{ padding: '0.25rem 0.5rem', fontSize: '0.8rem' }}
          >
            Compare
          </Button>
        </div>
      )
    }
  ];

  return (
    <div style={{ padding: '2rem', fontFamily: 'Inter, sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, margin: 0, color: '#1e293b' }}>Request for Quotations (Desktop)</h1>
          <p style={{ fontSize: '0.875rem', color: '#64748b', margin: '0.25rem 0 0 0' }}>Broadcast requests to suppliers and collect commercial responses</p>
        </div>
        <Button onClick={onOpenCreateModal} variant="primary">
          Create RFQ
        </Button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <div style={{ flex: 1 }}>
          <Input
            placeholder="Search RFQs..."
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
        onExportAll={onExportAll}
        onRowClick={onRowClick}
        loading={loading}
      />
    </div>
  );
};
