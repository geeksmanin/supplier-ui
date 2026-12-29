import React from 'react';
import { Button, DataTable } from '@geeksman/core-ui';
import type { CustomerContact, CustomerListDesktopProps } from './CustomerList.types';

export const CustomerListDesktop: React.FC<CustomerListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  onRefresh,
  handleOpenCreate,
  onExportAll,
  onRowClick
}) => {
  const columns = [
    { key: 'code', label: 'Code', sortable: true },
    { key: 'display_name', label: 'Display Name', sortable: true },
    { key: 'legal_name', label: 'Legal Name' },
    { key: 'email', label: 'Email' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'credit_limit',
      label: 'Credit Limit',
      render: (_: any, row: CustomerContact) => row.customer_profile?.credit_limit !== undefined ? `$${row.customer_profile.credit_limit.toLocaleString()}` : '-'
    },
    {
      key: 'payment_terms',
      label: 'Payment Terms',
      render: (_: any, row: CustomerContact) => row.customer_profile?.payment_terms || '-'
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' }
      ],
      render: (val: string) => (
        <span style={{
          color: val === 'active' ? '#16a34a' : '#dc2626',
          fontWeight: 600,
          fontSize: '0.85rem'
        }}>
          {val || 'active'}
        </span>
      )
    }
  ];

  return (
    <div style={{ padding: '1.25rem 1.75rem', fontFamily: 'Inter, system-ui, sans-serif', width: '100%', boxSizing: 'border-box' }}>
      <div style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.03)', padding: '1.25rem 1.5rem' }}>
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
          onExportAll={onExportAll ?? (() => Promise.resolve(data))}
          onRowClick={(row) => onRowClick?.(row)}
          loading={loading}
          onRefresh={onRefresh}
          actionButton={
            <Button variant="primary" onClick={handleOpenCreate}>+ Register Customer</Button>
          }
        />
      </div>
    </div>
  );
};
