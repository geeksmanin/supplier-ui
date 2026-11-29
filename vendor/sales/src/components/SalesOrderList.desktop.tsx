import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataTable, Button, Input, useBranch } from '@geeksman/core-ui';
import { ExternalLink, MessageSquare } from 'lucide-react';
import { SalesOrder } from './SalesOrderList';
import { getCurrencySymbol } from '../utils/currency';
import { CreateWithMaxxDesktopAction } from './CreateWithMaxxAction';

interface SalesOrderListDesktopProps {
  data: SalesOrder[];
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
  customDateStart: string;
  setCustomDateStart: (val: string) => void;
  customDateEnd: string;
  setCustomDateEnd: (val: string) => void;
  onOpenCreateModal: () => void;
  onOpenCreateOrgModal: () => void;
  onOpenCreateProductModal: () => void;
  onOpenCreateAddressModal: () => void;
  onOpenHoldModal: (order: SalesOrder) => void;
  onReleaseHold: (orderId: number) => void;
  onOpenChat?: (order: SalesOrder) => void;
  selectedIds: Set<number>;
  setSelectedIds: (ids: Set<any>) => void;
  handleToggleSelect: (id: number) => void;
  handleSelectAll: (checked: boolean) => void;
  handleDeleteSelected: () => void;
  handleDeleteAll: () => void;
  handleDeleteRow: (id: number) => void;
  onRefresh?: () => void;
  onRefreshData?: () => void;
}

const STATUS_TABS = [
  { label: 'All Orders', value: '' },
  { label: 'New', value: 'NEW', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'On Hold', value: 'ON_HOLD', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Processing', value: 'PROCESSING', color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff' },
  { label: 'Completed', value: 'COMPLETED', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  { label: 'Cancelled', value: 'CANCELLED', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' }
];

export const SalesOrderListDesktop: React.FC<SalesOrderListDesktopProps> = ({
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
  customDateStart,
  setCustomDateStart,
  customDateEnd,
  setCustomDateEnd,
  onOpenCreateModal,
  onOpenCreateOrgModal,
  onOpenCreateProductModal,
  onOpenCreateAddressModal,
  onOpenHoldModal,
  onReleaseHold,
  onOpenChat,
  selectedIds,
  setSelectedIds,
  handleDeleteSelected,
  handleDeleteAll,
  handleDeleteRow,
  onRefresh,
  onRefreshData
}) => {
  const startDateInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();

  useEffect(() => {
    if (columnFilters.order_date === 'custom') {
      const timer = setTimeout(() => {
        if (startDateInputRef.current && typeof startDateInputRef.current.showPicker === 'function') {
          try {
            startDateInputRef.current.showPicker();
          } catch (e) {
            console.error('Failed to trigger native showPicker:', e);
          }
        }
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [columnFilters.order_date]);

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'NEW':
        return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' };
      case 'ON_HOLD':
        return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
      case 'PROCESSING':
        return { bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' };
      case 'COMPLETED':
        return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
      case 'CANCELLED':
        return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' };
      default:
        return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' };
    }
  };

  const getFulfillmentBadgeStyle = (status: string) => {
    switch (status) {
      case 'DELIVERED':
        return { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' };
      case 'DELIVERING':
      case 'PARTIALLY_DELIVERED':
        return { bg: '#eef2ff', color: '#4338ca', border: '#c7d2fe' };
      case 'PACKING':
        return { bg: '#f0f9ff', color: '#0369a1', border: '#bae6fd' };
      case 'UNFULFILLED':
      default:
        return { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' };
    }
  };

  const getPaymentBadgeStyle = (status: string) => {
    switch (status) {
      case 'PAID':
        return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' };
      case 'PARTIALLY_PAID':
        return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' };
      case 'REFUNDED':
        return { bg: '#f8fafc', color: '#334155', border: '#cbd5e1' };
      case 'UNPAID':
      default:
        return { bg: '#fff1f2', color: '#be123c', border: '#fecdd3' };
    }
  };

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '80px',
      render: (_val: any, _row: SalesOrder, idx: number) =>
        (currentPage - 1) * pageSize + idx + 1
    },
    { 
      key: 'order_number', 
      label: 'Order Number', 
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Search number...'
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
      render: (_val: any, row: SalesOrder) => (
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
      key: 'customer_name_snapshot',
      label: 'Customer / Organisation',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter customer...',
      render: (val: string, row: SalesOrder) => {
        const name = val || (row.customer_id ? `Customer #${row.customer_id}` : 'Customer');
        if (row.customer_id) {
          return (
            <span
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/contacts-organisations/${row.customer_id}/360`);
              }}
              style={{
                fontWeight: 600,
                color: '#2563eb',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
              title={`View ${name} in Organisation Profile`}
              onMouseEnter={(e) => { e.currentTarget.style.textDecoration = 'underline'; }}
              onMouseLeave={(e) => { e.currentTarget.style.textDecoration = 'none'; }}
            >
              <span>{name}</span>
              <ExternalLink size={13} style={{ opacity: 0.7 }} />
            </span>
          );
        }
        return (
          <span style={{ fontWeight: 600, color: '#1e293b' }}>
            {name}
          </span>
        );
      }
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      filterType: 'text' as const,
      filterPlaceholder: 'Min amount...',
      render: (val: number, row: SalesOrder) => `${getCurrencySymbol(row.currency_code)} ${Number(val).toFixed(2)}`
    },
    {
      key: 'order_date',
      label: 'Order Date',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Last 1 Day', value: '1day' },
        { label: 'Last 1 Week', value: '1week' },
        { label: 'Last 1 Month', value: '1month' },
        { label: 'Last 1 Year', value: '1year' },
        { label: 'Custom Date Range', value: 'custom' }
      ],
      render: (val: string) => val ? new Date(val).toLocaleDateString() : '-'
    },
    {
      key: 'status',
      label: 'Order Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'New', value: 'NEW' },
        { label: 'On Hold', value: 'ON_HOLD' },
        { label: 'Processing', value: 'PROCESSING' },
        { label: 'Completed', value: 'COMPLETED' },
        { label: 'Cancelled', value: 'CANCELLED' }
      ],
      render: (val: string, row: SalesOrder) => {
        const style = getStatusBadgeStyle(val || 'NEW');
        return (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem' }}>
            <span style={{
              fontSize: '0.75rem',
              padding: '0.2rem 0.5rem',
              backgroundColor: style.bg,
              color: style.color,
              border: `1px solid ${style.border}`,
              borderRadius: '4px',
              fontWeight: 700,
              display: 'inline-block',
              width: 'fit-content'
            }}>
              {val || 'NEW'}
            </span>
            {val === 'ON_HOLD' && row.hold_reason && (
              <span style={{ fontSize: '0.68rem', color: '#b45309', fontWeight: 600 }}>
                {row.hold_reason.replace(/_/g, ' ')}
              </span>
            )}
          </div>
        );
      }
    },
    {
      key: 'fulfillment_status',
      label: 'Fulfillment',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Unfulfilled', value: 'UNFULFILLED' },
        { label: 'Packing', value: 'PACKING' },
        { label: 'Delivering', value: 'DELIVERING' },
        { label: 'Partially Delivered', value: 'PARTIALLY_DELIVERED' },
        { label: 'Delivered', value: 'DELIVERED' }
      ],
      render: (val: string) => {
        const style = getFulfillmentBadgeStyle(val || 'UNFULFILLED');
        return (
          <span style={{
            fontSize: '0.75rem',
            padding: '0.2rem 0.5rem',
            backgroundColor: style.bg,
            color: style.color,
            border: `1px solid ${style.border}`,
            borderRadius: '4px',
            fontWeight: 600
          }}>
            {val || 'UNFULFILLED'}
          </span>
        );
      }
    },
    {
      key: 'payment_status',
      label: 'Payment',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'Unpaid', value: 'UNPAID' },
        { label: 'Partially Paid', value: 'PARTIALLY_PAID' },
        { label: 'Paid', value: 'PAID' },
        { label: 'Refunded', value: 'REFUNDED' }
      ],
      render: (val: string) => {
        const style = getPaymentBadgeStyle(val || 'UNPAID');
        return (
          <span style={{
            fontSize: '0.75rem',
            padding: '0.2rem 0.5rem',
            backgroundColor: style.bg,
            color: style.color,
            border: `1px solid ${style.border}`,
            borderRadius: '4px',
            fontWeight: 600
          }}>
            {val || 'UNPAID'}
          </span>
        );
      }
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_val: any, row: SalesOrder) => (
        <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
          {row.status === 'ON_HOLD' ? (
            <Button
              variant="secondary"
              onClick={() => onReleaseHold(row.id)}
              style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem', fontWeight: 600, color: '#047857', borderColor: '#a7f3d0', backgroundColor: '#ecfdf5' }}
              title="Release Hold on Order"
            >
              Release Hold
            </Button>
          ) : row.status === 'NEW' || row.status === 'PROCESSING' ? (
            <Button
              variant="secondary"
              onClick={() => onOpenHoldModal(row)}
              style={{ padding: '0.35rem 0.5rem', fontSize: '0.75rem', fontWeight: 600, color: '#b45309', borderColor: '#fde68a', backgroundColor: '#fffbeb' }}
              title="Put Order on Hold"
            >
              Hold
            </Button>
          ) : null}
          <Button
            variant="secondary"
            onClick={() => navigate(`/sales-orders/${row.id}${window.location.search}`)}
            style={{ padding: '0.35rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="View Sales Order"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
          </Button>
          <Button
            variant="secondary"
            onClick={() => navigate(`/sales-orders/${row.id}/edit${window.location.search}`)}
            style={{ padding: '0.35rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
            title="Edit Sales Order"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4z"/>
            </svg>
          </Button>
          {onOpenChat && (
            <Button
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                onOpenChat(row);
              }}
              style={{ padding: '0.35rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#2563eb', borderColor: '#bfdbfe', backgroundColor: '#eff6ff' }}
              title="Chat & Attachments"
            >
              <MessageSquare size={15} />
            </Button>
          )}
          <Button
            variant="secondary"
            onClick={() => handleDeleteRow(row.id)}
            style={{ padding: '0.35rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#dc2626', borderColor: '#fca5a5' }}
            title="Delete Sales Order"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              <line x1="10" y1="11" x2="10" y2="17"/>
              <line x1="14" y1="11" x2="14" y2="17"/>
            </svg>
          </Button>
        </div>
      )
    }
  ];

  // Render custom date pickers inline if custom date range is selected
  const customDateFilters = columnFilters.order_date === 'custom' && (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', border: '1px solid #e2e8f0', padding: '0.25rem 0.5rem', borderRadius: '8px', backgroundColor: '#f8fafc' }}>
      <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#475569' }}>Custom Date:</span>
      <input
        ref={startDateInputRef}
        type="date"
        value={customDateStart}
        onChange={(e) => setCustomDateStart(e.target.value)}
        style={{ padding: '0.25rem', fontSize: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px' }}
      />
      <span style={{ fontSize: '0.75rem', color: '#64748b' }}>to</span>
      <input
        type="date"
        value={customDateEnd}
        onChange={(e) => setCustomDateEnd(e.target.value)}
        style={{ padding: '0.25rem', fontSize: '0.75rem', border: '1px solid #cbd5e1', borderRadius: '4px' }}
      />
    </div>
  );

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
                  transition: 'all 0.15s ease-in-out',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  boxShadow: isActive ? '0 1px 2px rgba(0,0,0,0.05)' : 'none'
                }}
              >
                {tab.value === 'ON_HOLD' && '⏸️ '}
                {tab.value === 'NEW' && '✨ '}
                {tab.value === 'PROCESSING' && '⚙️ '}
                {tab.value === 'COMPLETED' && '✅ '}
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
          loading={loading}
          columnFilters={columnFilters}
          setColumnFilters={setColumnFilters}
          filterDropdowns={customDateFilters}
          onRefresh={onRefresh || onRefreshData}
          onRowClick={(row) => navigate(`/sales-orders/${row.id}${window.location.search}`)}
          actionButton={
            <CreateWithMaxxDesktopAction
              entityType="orders"
              createLabel="+ Create Sales Order"
              createPath="/sales-orders/new"
              onRefresh={onRefresh || onRefreshData}
            />
          }
          selectable
          selectedIds={selectedIds}
          onSelectChange={(ids) => setSelectedIds(ids)}
          onBulkDelete={(ids) => handleDeleteSelected()}
        />
      </div>
    </div>
  );
};
