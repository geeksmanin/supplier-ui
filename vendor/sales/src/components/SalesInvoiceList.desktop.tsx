import React, { useState } from 'react';
import { DataTable, Button, TableRowActions } from '@geeksman/core-ui';
import {
  Plus,
  ArrowRightLeft,
  RefreshCw,
  FileText,
  CheckCircle2,
  Clock,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { SalesInvoice } from './SalesInvoiceList';
import { UnifiedVoucherPosting } from '../hooks/useSalesInvoices';
import { ConvertSalesOrderModal, SalesInvoicePostingsDrawer } from './invoices/SalesInvoiceListModals';
import './invoices/SalesInvoiceStyles.css';

interface SalesInvoiceListDesktopProps {
  data: SalesInvoice[];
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
  onViewInvoice: (invoiceId: number) => void;
  onEditInvoice: (invoiceId: number) => void;
  organisations: any[];
  variants: any[];
  salesOrders: any[];
  handleConvertFromOrder: (orderId: number) => Promise<void>;
  onRefresh?: () => void;
  postings?: UnifiedVoucherPosting[];
  loadingPostings?: boolean;
  fetchInvoicePostings?: (invoice: SalesInvoice) => Promise<void>;
  activeBranch?: string;
  isMultiBranch?: boolean;
  availableBranches?: any[];
}

const STATUS_TABS = [
  { label: 'All Invoices', value: '' },
  { label: 'Draft', value: 'DRAFT', color: '#1d4ed8', bg: '#eff6ff' },
  { label: 'Unpaid', value: 'UNPAID', color: '#a16207', bg: '#fef9c3' },
  { label: 'Partially Paid', value: 'PARTIALLY_PAID', color: '#b45309', bg: '#fef3c7' },
  { label: 'Paid', value: 'PAID', color: '#15803d', bg: '#dcfce7' },
  { label: 'Overdue', value: 'OVERDUE', color: '#b91c1c', bg: '#fee2e2' },
  { label: 'Cancelled', value: 'CANCELLED', color: '#64748b', bg: '#f1f5f9' },
];

export const SalesInvoiceListDesktop: React.FC<SalesInvoiceListDesktopProps> = ({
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
  onViewInvoice,
  onEditInvoice,
  organisations,
  salesOrders,
  handleConvertFromOrder,
  onRefresh,
  postings = [],
  loadingPostings = false,
  fetchInvoicePostings,
  activeBranch = '',
  isMultiBranch = false,
  availableBranches = [],
}) => {
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<SalesInvoice | null>(null);

  const handleRowClick = (invoice: SalesInvoice) => {
    setSelectedInvoice(invoice);
    if (fetchInvoicePostings) {
      void fetchInvoicePostings(invoice);
    }
  };

  const getStatusBadgeStyle = (statusVal: string) => {
    switch (statusVal) {
      case 'PAID':
        return { bg: '#dcfce7', color: '#15803d', border: '#86efac', icon: CheckCircle2 };
      case 'PARTIALLY_PAID':
        return { bg: '#fef3c7', color: '#b45309', border: '#fde68a', icon: Clock };
      case 'UNPAID':
        return { bg: '#fef9c3', color: '#a16207', border: '#fde047', icon: Clock };
      case 'OVERDUE':
        return { bg: '#fee2e2', color: '#b91c1c', border: '#fca5a5', icon: AlertCircle };
      case 'CANCELLED':
        return { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1', icon: AlertCircle };
      default:
        return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe', icon: FileText };
    }
  };

  const columns = [
    {
      key: 'sno',
      label: 'S.No.',
      width: '65px',
      render: (_v: any, _r: any, idx: number) => (currentPage - 1) * pageSize + idx + 1,
    },
    {
      key: 'invoice_number',
      label: 'Invoice #',
      sortable: true,
      filterType: 'text' as const,
      filterPlaceholder: 'Search invoice #...',
      render: (val: string, row: SalesInvoice & { series_code?: string; offline_bill_number?: string }) => (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span
            onClick={(e) => {
              e.stopPropagation();
              onViewInvoice(row.id);
            }}
            style={{ fontWeight: 700, color: '#2563eb', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            {row.series_code && (
              <span style={{ fontSize: '0.68rem', fontWeight: 800, backgroundColor: '#eff6ff', color: '#1d4ed8', padding: '1px 5px', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                {row.series_code}
              </span>
            )}
            <span>{val || 'Draft Invoice'}</span>
            <ExternalLink size={12} />
          </span>
          {row.offline_bill_number && (
            <span style={{ fontSize: '0.68rem', color: '#64748b', fontFamily: 'monospace' }}>
              Offline: {row.offline_bill_number}
            </span>
          )}
        </div>
      ),
    },
    ...(activeBranch === 'ALL' || isMultiBranch
      ? [
        {
          key: 'business_code',
          label: 'Branch',
          sortable: true,
          filterType: 'select' as const,
          filterOptions: [
            { label: 'All Branches', value: '' },
            ...(availableBranches || []).map((b: any) => ({ label: `[${b.code}] ${b.name}`, value: b.code })),
          ],
          render: (_val: any, row: SalesInvoice) => (
            <span style={{ fontSize: '0.75rem', padding: '2px 8px', borderRadius: '6px', fontWeight: 700, backgroundColor: '#eff6ff', color: '#2563eb' }}>
              [{row.business_code || 'HQ'}]
            </span>
          ),
        },
      ]
      : []),
    {
      key: 'sales_order_id',
      label: 'Linked Sales Order',
      render: (val: number) => {
        if (!val) return <span style={{ color: '#94a3b8' }}>-</span>;
        const order = salesOrders.find((o) => o.id === val);
        return <span style={{ fontWeight: 600, color: '#334155' }}>{order ? order.order_number : `#${val}`}</span>;
      },
    },
    {
      key: 'customer_id',
      label: 'Customer',
      filterType: 'select' as const,
      filterOptions: organisations.map((o) => ({ label: o.name || o.legal_name, value: String(o.id) })),
      render: (val: string, row: SalesInvoice) => {
        const org = organisations.find((o) => String(o.id) === String(val));
        const customerName = org ? org.name || org.legal_name : row?.customer_name_snapshot || (val ? `Customer #${val}` : '-');
        const isPos = Boolean(row?.pos_counter_id || row?.pos_shift_id || row?.metadata?.pos_counter_id || row?.metadata?.pos_shift_id);
        return (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span style={{ fontWeight: 600, color: '#0f172a' }}>{customerName}</span>
              {isPos && (
                <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '1px 5px', borderRadius: '4px', backgroundColor: '#e0f2fe', color: '#0369a1' }}>
                  POS
                </span>
              )}
            </div>
            {org?.tax_number && <div style={{ fontSize: '0.72rem', color: '#64748b' }}>GST: {org.tax_number}</div>}
          </div>
        );
      },
    },
    {
      key: 'invoice_date',
      label: 'Invoice Date',
      filterType: 'date' as const,
      render: (val: string) =>
        !val || val.startsWith('0001') || new Date(val).getFullYear() <= 1970
          ? '-'
          : new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    {
      key: 'due_date',
      label: 'Due Date',
      filterType: 'date' as const,
      render: (val: string) =>
        !val || val.startsWith('0001') || new Date(val).getFullYear() <= 1970
          ? '-'
          : new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    {
      key: 'total_amount',
      label: 'Total Amount',
      render: (val: number) => (
        <span style={{ fontWeight: 700, color: '#0f172a' }}>
          ₹{Number(val || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      filterType: 'select' as const,
      filterOptions: STATUS_TABS.filter((t) => t.value).map((t) => ({ label: t.label, value: t.value })),
      render: (val: string) => {
        const badge = getStatusBadgeStyle(val);
        const Icon = badge.icon;
        return (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '0.72rem',
              fontWeight: 600,
              backgroundColor: badge.bg,
              color: badge.color,
              border: `1px solid ${badge.border}`,
            }}
          >
            <Icon size={12} />
            <span>{val || 'DRAFT'}</span>
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      width: '100px',
      render: (_: any, row: SalesInvoice) => (
        <div onClick={(e) => e.stopPropagation()}>
          <TableRowActions
            onView={() => onViewInvoice(row.id)}
            onEdit={() => onEditInvoice(row.id)}
            viewTitle="View Invoice"
            editTitle="Edit Invoice"
          />
        </div>
      ),
    },
  ];

  return (
    <div className="si-list-wrap">
      <div className="si-list-card">
        <div className="si-list-tabs-bar">
          <div className="si-list-tabs">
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
                    fontSize: '0.78rem',
                    fontWeight: isActive ? 700 : 500,
                    cursor: 'pointer',
                    border: isActive ? `1.5px solid ${tab.color || '#2563eb'}` : '1px solid #e2e8f0',
                    backgroundColor: isActive ? tab.bg || '#eff6ff' : '#ffffff',
                    color: isActive ? tab.color || '#1d4ed8' : '#475569',
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {onRefresh && (
            <Button variant="secondary" onClick={onRefresh} title="Refresh invoice records">
              <RefreshCw size={13} />
              <span>Refresh</span>
            </Button>
          )}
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
          onRowClick={handleRowClick}
          actionButton={
            <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center' }}>
              <Button onClick={() => setShowConvertModal(true)} variant="secondary">
                <ArrowRightLeft size={14} />
                <span>Convert Sales Order</span>
              </Button>
              <Button onClick={onOpenCreateModal} variant="primary">
                <Plus size={15} />
                <span>+ Create Invoice</span>
              </Button>
            </div>
          }
        />
      </div>

      <ConvertSalesOrderModal
        key={showConvertModal ? 'open' : 'closed'}
        isOpen={showConvertModal}
        onClose={() => setShowConvertModal(false)}
        salesOrders={salesOrders}
        onConvert={(orderId) => {
          void handleConvertFromOrder(orderId);
        }}
      />

      <SalesInvoicePostingsDrawer
        key={selectedInvoice ? String(selectedInvoice.id) : 'empty'}
        invoice={selectedInvoice}
        postings={postings}
        loading={loadingPostings}
        onClose={() => setSelectedInvoice(null)}
        onEditInvoice={onEditInvoice}
      />
    </div>
  );
};
