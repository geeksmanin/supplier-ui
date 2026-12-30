import React from 'react';
import { DataTable, Button } from '@geeksman/core-ui';
import { Plus, Upload, ExternalLink } from 'lucide-react';
import { DirectReceiveModal } from '../DirectReceiveModal';
import { PurchaseOrderRowActions } from './PurchaseOrderRowActions';
import type { PurchaseOrder, PurchaseOrderListViewProps } from './PurchaseOrderList.types';

export const PurchaseOrderListDesktop: React.FC<PurchaseOrderListViewProps> = ({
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
  isMaxxEnabled,
  selectedPOForReceive,
  onCloseDirectReceive,
  onOpenDirectReceive,
  onNavigate,
  onRefreshData,
  onOpenCreateModal,
  onDeletePO,
  onExportAll,
}) => {

  const getStatusBadge = (val: string) => {
    let bg = '#f1f5f9';
    let fg = '#475569';
    if (val === 'APPROVED') { bg = '#dcfce7'; fg = '#15803d'; }
    else if (val === 'REACHED') { bg = '#dbeafe'; fg = '#1e40af'; }
    else if (val === 'RECEIVED') { bg = '#ede9fe'; fg = '#6d28d9'; }
    else if (val === 'CLOSED') { bg = '#e2e8f0'; fg = '#334155'; }
    else if (val === 'DRAFT') { bg = '#fef3c7'; fg = '#b45309'; }

    return (
      <span style={{
        fontSize: '0.75rem',
        padding: '0.2rem 0.55rem',
        backgroundColor: bg,
        color: fg,
        borderRadius: '6px',
        fontWeight: 700,
        letterSpacing: '0.02em',
        display: 'inline-block'
      }}>
        {val}
      </span>
    );
  };

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      render: (_val: any, _row: any, idx: number) => (currentPage - 1) * pageSize + idx + 1
    },
    {
      key: 'purchase_order_number',
      label: 'PO Number',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Filter PO #',
      render: (val: string, row: PurchaseOrder) => (
        <span
          onClick={() => onNavigate(`/purchase-orders/${row.id}${window.location.search}`)}
          style={{
            fontWeight: 700,
            color: '#1d4ed8',
            fontFamily: 'monospace',
            fontSize: '0.875rem',
            cursor: 'pointer'
          }}
        >
          {val}
        </span>
      )
    },
    {
      key: 'supplier_name',
      label: 'Supplier / Vendor',
      filterType: 'text' as const,
      filterPlaceholder: 'Filter Vendor',
      render: (_val: any, row: PurchaseOrder) => {
        const name = row.supplier_name || (row.supplier_id ? `Supplier #${row.supplier_id}` : 'General Vendor');
        if (row.supplier_id) {
          return (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(`/contacts-organisations/${row.supplier_id}/360`);
              }}
              style={{
                fontWeight: 600,
                color: '#2563eb',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
              }}
              title={`View ${name} Organisation Profile`}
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
      key: 'order_date',
      label: 'Order Date',
      sortable: true,
      render: (_val: any, row: PurchaseOrder) => (
        <span style={{ fontSize: '0.825rem', color: '#64748b' }}>
          {row.order_date ? new Date(row.order_date).toLocaleDateString('en-IN') : '-'}
        </span>
      )
    },
    {
      key: 'total_amount',
      label: 'Total Value (₹)',
      sortable: true,
      render: (_val: any, row: PurchaseOrder) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          ₹{Number(row.total_amount || row.grand_total || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </span>
      )
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: [
        { label: 'DRAFT', value: 'DRAFT' },
        { label: 'APPROVED', value: 'APPROVED' },
        { label: 'REACHED', value: 'REACHED' },
        { label: 'RECEIVED', value: 'RECEIVED' },
        { label: 'CLOSED', value: 'CLOSED' }
      ],
      render: (val: string) => getStatusBadge(val)
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '80px',
      render: (_val: any, row: PurchaseOrder) => (
        <PurchaseOrderRowActions
          row={row}
          onView={() => onNavigate(`/purchase-orders/${row.id}${window.location.search}`)}
          onDirectReceive={() => onOpenDirectReceive(row)}
          onEdit={() => onNavigate(`/purchase-orders/${row.id}/edit${window.location.search}`)}
          onDelete={() => onDeletePO(row.id)}
        />
      ),
    }
  ];

  return (
    <div style={{ padding: '1rem 1.5rem', fontFamily: 'Inter, sans-serif', width: '100%', boxSizing: 'border-box' }}>
      <DataTable
        columns={columns}
        data={data}
        searchVal={searchVal}
        setSearchVal={setSearchVal}
        columnFilters={columnFilters}
        setColumnFilters={setColumnFilters}
        searchPlaceholder="Search PO number, supplier, status..."
        pageSize={pageSize}
        setPageSize={setPageSize}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        totalItems={total}
        onExportAll={onExportAll}
        loading={loading}
        onRefresh={onRefreshData}
        onRowClick={(row) => onNavigate(`/purchase-orders/${row.id}${window.location.search}`)}
        actionButton={
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <button
              type="button"
              onClick={() => isMaxxEnabled && onNavigate('/purchase-orders/import')}
              disabled={!isMaxxEnabled}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                backgroundColor: !isMaxxEnabled ? '#f1f5f9' : '#ffffff',
                border: '1px solid #cbd5e1',
                color: !isMaxxEnabled ? '#94a3b8' : '#1e40af',
                padding: '0.5rem 0.95rem',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: !isMaxxEnabled ? 'not-allowed' : 'pointer',
                opacity: !isMaxxEnabled ? 0.65 : 1,
                whiteSpace: 'nowrap',
                transition: 'all 0.2s',
                boxShadow: !isMaxxEnabled ? 'none' : '0 1px 2px rgba(0,0,0,0.05)',
              }}
              title={!isMaxxEnabled ? 'MaxxERP integration is not enabled' : 'Import Purchase Orders from MaxxERP'}
            >
              <Upload size={16} color={!isMaxxEnabled ? '#94a3b8' : '#2563eb'} />
              <span>Import Maxx Purchase Order</span>
            </button>
            <Button onClick={onOpenCreateModal} variant="primary" style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', whiteSpace: 'nowrap' }}>
              <Plus size={16} /> Create Purchase Order
            </Button>
          </div>
        }
      />

      {selectedPOForReceive && (
        <DirectReceiveModal
          isOpen={true}
          onClose={onCloseDirectReceive}
          poId={selectedPOForReceive.poId}
          poNumber={selectedPOForReceive.poNumber}
          supplierId={selectedPOForReceive.supplierId}
          supplierName={selectedPOForReceive.supplierName}
          items={selectedPOForReceive.items}
          onSuccess={() => {
            onCloseDirectReceive();
            onRefreshData?.();
          }}
        />
      )}
    </div>
  );
};

