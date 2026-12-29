import React from 'react';
import { DataTable, Button, TableRowActions } from '@geeksman/core-ui';
import { SalesChallan } from './SalesChallanList';

interface SalesChallanListDesktopProps {
  data: SalesChallan[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (page: number) => void;
  pageSize: number;
  setPageSize: (size: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  onExportAll?: () => Promise<any[]>;
  onOpenCreateModal: () => void;
  organisations: any[];
  variants: any[];
  salesOrders: any[];
  selectedIds: Set<number>;
  setSelectedIds: (ids: Set<any>) => void;
  handleDeleteRow: (id: number) => void;
  handleDeleteSelected: () => void;
  activeBranch?: any;
  isMultiBranch?: boolean;
  availableBranches?: any[];
  onNavigate?: (path: string) => void;
}

const STATUS_TABS = [
  { label: 'All Challans', value: '' },
  { label: 'Draft', value: 'DRAFT', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Dispatched', value: 'DISPATCHED', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Delivered', value: 'DELIVERED', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  { label: 'Cancelled', value: 'CANCELLED', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' }
];

export const SalesChallanListDesktop: React.FC<SalesChallanListDesktopProps> = ({
  data,
  total,
  loading,
  currentPage,
  setCurrentPage,
  pageSize,
  setPageSize,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  onExportAll,
  onOpenCreateModal,
  organisations,
  salesOrders,
  selectedIds,
  setSelectedIds,
  handleDeleteRow,
  handleDeleteSelected,
  activeBranch,
  isMultiBranch,
  availableBranches,
  onNavigate,
}) => {

  const getStatusBadgeStyle = (statusVal: string) => {
    switch (statusVal) {
      case 'DRAFT':
        return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
      case 'DISPATCHED':
        return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
      case 'DELIVERED':
        return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
      case 'CANCELLED':
        return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
      default:
        return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
    }
  };

  const columns = [
    { key: 'sno', label: 'S.No.', width: '70px', render: (_v: any, _r: any, idx: number) => (currentPage - 1) * pageSize + idx + 1 },
    {
      key: 'challan_number',
      label: 'Challan Number',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Search number...',
      render: (val: string, row: SalesChallan) => (
        <span style={{ fontWeight: 650, color: '#2563eb', cursor: 'pointer' }}>
          {val || `CH-${row.id}`}
        </span>
      )
    },
    ...(activeBranch === 'ALL' || isMultiBranch ? [{
      key: 'business_code',
      label: 'Branch',
      sortable: true,
      filterType: 'select' as const,
      filterOptions: [
        { label: 'All Branches', value: '' },
        ...(availableBranches || []).map((b: any) => ({ label: `[${b.code}] ${b.name}`, value: b.code }))
      ],
      render: (_val: any, row: SalesChallan) => (
        <span style={{
          fontSize: '0.75rem',
          padding: '2px 8px',
          borderRadius: '6px',
          fontWeight: 700,
          backgroundColor: '#eff6ff',
          color: '#2563eb',
          border: '1px solid #bfdbfe'
        }}>
          [{row.business_code || 'HQ'}]
        </span>
      )
    }] : []),
    {
      key: 'sales_order_id',
      label: 'Sales Order Ref',
      render: (val: number) => {
        if (!val) return '-';
        const order = salesOrders.find(o => o.id === val);
        return order ? (
          <span style={{ fontWeight: 500, color: '#475569' }}>
            {order.order_number || `Order #${order.id}`}
          </span>
        ) : `Order #${val}`;
      }
    },
    {
      key: 'customer_id',
      label: 'Customer / Organisation',
      filterType: 'select' as const,
      filterOptions: organisations.map(o => ({ label: o.name, value: String(o.id) })),
      render: (val: string) => {
        const org = organisations.find(o => String(o.id) === String(val));
        return (
          <span style={{ fontWeight: 600, color: '#1e293b' }}>
            {org ? org.name : (val || '-')}
          </span>
        );
      }
    },
    {
      key: 'challan_date',
      label: 'Challan Date',
      filterType: 'date' as const,
      render: (val: string) => {
        if (!val) return '-';
        try {
          return new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        } catch {
          return val;
        }
      }
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Draft', value: 'DRAFT' },
        { label: 'Dispatched', value: 'DISPATCHED' },
        { label: 'Delivered', value: 'DELIVERED' },
        { label: 'Cancelled', value: 'CANCELLED' }
      ],
      render: (val: string) => {
        const badge = getStatusBadgeStyle(val);
        return (
          <span style={{
            padding: '0.2rem 0.6rem',
            borderRadius: '12px',
            fontSize: '0.75rem',
            fontWeight: 600,
            backgroundColor: badge.bg,
            color: badge.color,
            border: `1px solid ${badge.border}`
          }}>
            {val || 'DRAFT'}
          </span>
        );
      }
    },
    {
      key: 'action',
      label: 'Actions',
      width: '100px',
      render: (_v: any, row: SalesChallan) => (
        <TableRowActions
          onView={() => onNavigate?.(`/sales-challans/${row.id}${window.location.search}`)}
          onEdit={() => onNavigate?.(`/sales-challans/${row.id}/edit${window.location.search}`)}
          onDelete={() => handleDeleteRow(row.id)}
          viewTitle="View Challan Details"
          editTitle="Edit Challan"
          deleteTitle="Delete Challan"
        />
      )
    }
  ];

  return (
    <div style={{ padding: '0.5rem 0', fontFamily: 'Inter, sans-serif', backgroundColor: '#f8fafc', minHeight: '100vh' }}>
      <div style={{
        backgroundColor: '#ffffff',
        borderRadius: '14px',
        border: '1px solid #e2e8f0',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.025)',
        overflow: 'hidden',
        padding: '1rem'
      }}>
        {/* Status Quick Filter Bar */}
        <div style={{
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'center',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
          paddingBottom: '0.75rem',
          borderBottom: '1px solid #f1f5f9'
        }}>
          {STATUS_TABS.map((tab) => {
            const isActive = (columnFilters.status || '') === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => {
                  const next = { ...columnFilters };
                  if (tab.value) next.status = tab.value;
                  else delete next.status;
                  setColumnFilters(next);
                }}
                style={{
                  padding: '0.35rem 0.85rem',
                  borderRadius: '20px',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 700 : 500,
                  border: isActive ? `1.5px solid ${tab.border || '#3b82f6'}` : '1px solid #e2e8f0',
                  backgroundColor: isActive ? (tab.bg || '#eff6ff') : '#ffffff',
                  color: isActive ? (tab.color || '#1d4ed8') : '#64748b',
                  cursor: 'pointer',
                  transition: 'background-color 0.15s cubic-bezier(0.25, 1, 0.5, 1)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                {tab.value === 'DRAFT' && '📄 '}
                {tab.value === 'DISPATCHED' && '🚚 '}
                {tab.value === 'DELIVERED' && '✅ '}
                {tab.value === 'CANCELLED' && '❌ '}
                {tab.label}
              </button>
            );
          })}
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
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          onRowClick={(row) => onNavigate?.(`/sales-challans/${row.id}${window.location.search}`)}
          actionButton={
            <Button onClick={onOpenCreateModal} variant="primary">
              + Create Sales Challan
            </Button>
          }
          selectable
          selectedIds={selectedIds}
          onSelectChange={(ids) => setSelectedIds(ids)}
          onBulkDelete={() => handleDeleteSelected()}
        />
      </div>
    </div>
  );
};
