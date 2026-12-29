import React from 'react';
import { DataTable, Column, Button, formatINR, formatDate, ConfirmModal } from '@geeksman/core-ui';
import { Plus } from 'lucide-react';
import { PurchaseInvoice } from '../../hooks/usePurchaseInvoices';
import { UsePurchaseInvoiceListReturn } from '../../hooks/usePurchaseInvoiceList';
import { PurchaseInvoiceRowActions } from './PurchaseInvoiceRowActions';

export interface PurchaseInvoiceListDesktopProps extends UsePurchaseInvoiceListReturn {}

export const PurchaseInvoiceListDesktop: React.FC<PurchaseInvoiceListDesktopProps> = ({
  invoices,
  totalCount,
  loading,
  searchVal,
  pageParam,
  limitParam,
  handleSearchChange,
  handlePageChange,
  handlePageSizeChange,
  handleRefresh,
  handleApprove,
  handleConfirmCancel,
  confirmCancelId,
  setConfirmCancelId,
  handleRowClick,
  handleView,
  handleEdit,
  handleCreateNew,
  onExportAll,
}) => {
  const columns: Column<PurchaseInvoice>[] = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '60px',
      align: 'center' as const,
      render: (_val, _row, index) => (pageParam - 1) * limitParam + index + 1,
    },
    {
      key: 'document_number',
      label: 'Invoice No.',
      width: '180px',
      render: (_val, row: PurchaseInvoice) => (
        <span style={{ fontWeight: 600, color: '#0f172a' }}>{row.document_number}</span>
      ),
    },
    {
      key: 'vendor_invoice_number',
      label: 'Vendor Bill No.',
      width: '160px',
      render: (_val, row: PurchaseInvoice) => (
        <span style={{ color: '#475569', fontWeight: 500 }}>{row.vendor_invoice_number || '—'}</span>
      ),
    },
    {
      key: 'supplier_name',
      label: 'Supplier',
      render: (_val, row: PurchaseInvoice) => (
        <div>
          <div style={{ fontWeight: 600, color: '#1e293b' }}>{row.supplier_name || '—'}</div>
          {row.purchase_order_number && (
            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>PO: {row.purchase_order_number}</div>
          )}
        </div>
      ),
    },
    {
      key: 'invoice_date',
      label: 'Invoice Date',
      width: '130px',
      render: (_val, row: PurchaseInvoice) => formatDate(row.invoice_date || row.document_date),
    },
    {
      key: 'document_date',
      label: 'Entry Date',
      width: '130px',
      render: (_val, row: PurchaseInvoice) => formatDate(row.document_date),
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      width: '140px',
      align: 'right' as const,
      render: (_val, row: PurchaseInvoice) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>{formatINR(row.total_amount)}</span>
      ),
    },
    {
      key: 'commercial_status',
      label: 'Status',
      width: '120px',
      align: 'center' as const,
      render: (_val, row: PurchaseInvoice) => {
        const status = row.commercial_status || row.status || 'DRAFT';
        const isConfirmed = status === 'CONFIRMED' || status === 'APPROVED';
        const isCancelled = status === 'CANCELLED';
        const bgColor = isConfirmed ? '#dcfce7' : isCancelled ? '#fee2e2' : '#fef9c3';
        const textColor = isConfirmed ? '#166534' : isCancelled ? '#991b1b' : '#854d0e';
        return (
          <span
            style={{
              padding: '3px 8px',
              borderRadius: '6px',
              fontSize: '0.75rem',
              fontWeight: 700,
              backgroundColor: bgColor,
              color: textColor,
              textTransform: 'uppercase',
            }}
          >
            {status}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '80px',
      align: 'center' as const,
      render: (_val, row: PurchaseInvoice) => (
        <PurchaseInvoiceRowActions
          row={row}
          onView={handleView}
          onEdit={handleEdit}
          onApprove={handleApprove}
          onCancel={(id) => setConfirmCancelId(Number(id))}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: '1.25rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Integrated DataList Table */}
      <DataTable
        columns={columns}
        data={invoices}
        loading={loading}
        onRowClick={handleRowClick}
        searchVal={searchVal}
        setSearchVal={handleSearchChange}
        searchPlaceholder="Search invoice no, vendor bill, supplier..."
        totalItems={totalCount}
        onExportAll={onExportAll}
        currentPage={pageParam}
        pageSize={limitParam}
        setCurrentPage={handlePageChange}
        setPageSize={handlePageSizeChange}
        onRefresh={handleRefresh}
        actionButton={
          <Button variant="primary" onClick={handleCreateNew}>
            <Plus size={16} style={{ marginRight: '6px' }} /> New Purchase Invoice
          </Button>
        }
      />

      {confirmCancelId !== null && (
        <ConfirmModal
          isOpen={true}
          title="Cancel Purchase Invoice"
          message="Are you sure you want to cancel this purchase invoice? This action will mark it cancelled in the Trade Engine."
          confirmText="Cancel Invoice"
          cancelText="Keep Invoice"
          variant="danger"
          onConfirm={handleConfirmCancel}
          onCancel={() => setConfirmCancelId(null)}
        />
      )}
    </div>
  );
};
