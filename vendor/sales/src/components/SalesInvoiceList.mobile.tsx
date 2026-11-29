import React, { useState } from 'react';
import { DataListMobile, DataListFilterOption, DataListCardProps, DataListDetailConfig, Button, Select } from '@geeksman/core-ui';
import { ArrowRightLeft, Edit } from 'lucide-react';
import { SalesInvoice } from './SalesInvoiceList';
import { parseInvoiceAddressString } from '../hooks/useSalesInvoiceList';

interface SalesInvoiceListMobileProps {
  data: SalesInvoice[];
  total?: number;
  loading: boolean;
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  pageSize?: number;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  customDateStart?: string;
  setCustomDateStart?: (val: string) => void;
  customDateEnd?: string;
  setCustomDateEnd?: (val: string) => void;
  onOpenCreateModal: () => void;
  onEditInvoice: (invoiceId: number) => void;
  organisations: any[];
  variants: any[];
  salesOrders: any[];
  handleConvertFromOrder: (orderId: number) => Promise<void>;
  onRefresh?: () => void;
  detailsCache: Record<number, any>;
  loadingDetails: Record<number, boolean>;
  fetchInvoiceDetails: (invoiceId: number) => Promise<void>;
  activeBranch: string;
  isMultiBranch: boolean;
  availableBranches: any[];
}

const STATUS_TABS: DataListFilterOption[] = [
  { label: 'All', value: '' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Unpaid', value: 'UNPAID' },
  { label: 'Paid', value: 'PAID' },
  { label: 'Overdue', value: 'OVERDUE' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

const getStatusBadgeStyle = (statusVal: string) => {
  switch (statusVal) {
    case 'PAID':
      return { bg: '#dcfce7', color: '#15803d' };
    case 'UNPAID':
      return { bg: '#fef9c3', color: '#a16207' };
    case 'OVERDUE':
      return { bg: '#fee2e2', color: '#b91c1c' };
    case 'DRAFT':
      return { bg: '#eff6ff', color: '#1d4ed8' };
    default:
      return { bg: '#f1f5f9', color: '#475569' };
  }
};

const formatSafeDate = (val?: string) => {
  if (!val || val.startsWith('0001') || new Date(val).getFullYear() <= 1970) return '-';
  return new Date(val).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const SalesInvoiceListMobile: React.FC<SalesInvoiceListMobileProps> = ({
  data,
  total = 0,
  loading,
  currentPage = 1,
  setCurrentPage,
  pageSize = 10,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  customDateStart = '',
  setCustomDateStart,
  customDateEnd = '',
  setCustomDateEnd,
  onOpenCreateModal,
  onEditInvoice,
  organisations,
  salesOrders,
  handleConvertFromOrder,
  detailsCache,
  loadingDetails,
  fetchInvoiceDetails,
  activeBranch,
  isMultiBranch,
  availableBranches,
}) => {
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [selectedOrderIdToConvert, setSelectedOrderIdToConvert] = useState('');

  const triggerConvert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderIdToConvert) return;
    void handleConvertFromOrder(Number(selectedOrderIdToConvert)).then(() => {
      setShowConvertModal(false);
      setSelectedOrderIdToConvert('');
    });
  };

  const getCardProps = (item: SalesInvoice, index?: number): DataListCardProps => {
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const customerName = org ? org.name || org.legal_name : item.customer_name_snapshot || (item.customer_id ? `Customer #${item.customer_id}` : '-');
    const isPos = Boolean(item.pos_counter_id || item.pos_shift_id || item.metadata?.pos_counter_id || item.metadata?.pos_shift_id);
    const badge = getStatusBadgeStyle(item.status);
    const serialNo = (currentPage - 1) * pageSize + (index !== undefined ? index + 1 : 1);

    return {
      serialNumber: serialNo,
      title: item.invoice_number,
      badge: { label: item.status, bg: badge.bg, color: badge.color },
      subtitle: (
        <span>
          <strong>Customer:</strong> {customerName}
        </span>
      ),
      tags: [
        ...(activeBranch === 'ALL' || isMultiBranch ? [{ label: `[${item.business_code || 'HQ'}]`, bg: '#eff6ff', color: '#2563eb' }] : []),
        ...(isPos ? [{ label: 'POS', bg: '#e0f2fe', color: '#0369a1' }] : []),
        ...(item.sales_order_id ? [{ label: `SO Ref: #${item.sales_order_id}` }] : []),
      ],
      footerLeft: formatSafeDate(item.invoice_date),
      footerRight: `₹${Number(item.total_amount || 0).toFixed(2)}`,
      actions: [
        {
          label: 'Edit',
          icon: <Edit size={12} />,
          onClick: (e) => {
            e.stopPropagation();
            onEditInvoice(item.id);
          },
        },
      ],
    };
  };

  const getDetailConfig = (baseItem: SalesInvoice): DataListDetailConfig => {
    if (!detailsCache[baseItem.id] && !loadingDetails[baseItem.id]) {
      void fetchInvoiceDetails(baseItem.id);
    }
    const item = detailsCache[baseItem.id] || baseItem;
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const customerName = org ? org.name || org.legal_name : item.customer_name_snapshot || (item.customer_id ? `Customer #${item.customer_id}` : '-');
    const badge = getStatusBadgeStyle(item.status);
    const so = salesOrders.find((o) => o.id === item.sales_order_id);
    const items: any[] = item.items || item.lines || [];

    const billingAddr = parseInvoiceAddressString(item.billing_address || (item as any).billing_address_snapshot_json);
    const shippingAddr = parseInvoiceAddressString(item.shipping_address || (item as any).shipping_address_snapshot_json);
    const fallbackAddr = parseInvoiceAddressString((item as any).address || (item as any).customer_address || (org ? org.address || org.billing_address : undefined));
    const addressProps: Array<{ label: string; value: React.ReactNode; fullWidth?: boolean }> = [];
    if (billingAddr) addressProps.push({ label: 'Billing Address', value: billingAddr, fullWidth: true });
    if (shippingAddr) addressProps.push({ label: 'Shipping Address', value: shippingAddr, fullWidth: true });
    if (!billingAddr && !shippingAddr && fallbackAddr) addressProps.push({ label: 'Customer Address', value: fallbackAddr, fullWidth: true });
    if (addressProps.length === 0) {
      addressProps.push({
        label: 'Billing & Delivery Address',
        value: loadingDetails[baseItem.id] ? 'Retrieving address...' : 'No address recorded',
        fullWidth: true,
      });
    }

    return {
      title: item.invoice_number,
      subtitle: org ? `Customer: ${org.name}` : undefined,
      badge: (
        <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', backgroundColor: badge.bg, color: badge.color }}>
          {item.status}
        </span>
      ),
      sections: [
        {
          title: 'Invoice Summary',
          properties: [
            { label: 'Invoice Number', value: item.invoice_number },
            ...(activeBranch === 'ALL' || isMultiBranch ? [{ label: 'Branch', value: `[${item.business_code || 'HQ'}]` }] : []),
            { label: 'Invoice Date', value: formatSafeDate(item.invoice_date) },
            { label: 'Due Date', value: formatSafeDate((item as any).due_date) },
            { label: 'Total Amount', value: `₹ ${(item.total_amount || 0).toFixed(2)}` },
            { label: 'Payment Status', value: item.status },
            { label: 'Sales Order Ref', value: so ? `${so.order_number} (#${so.id})` : item.sales_order_id ? `#${item.sales_order_id}` : '-' },
          ],
        },
        {
          title: 'Customer Details',
          properties: [{ label: 'Customer Name', value: customerName, fullWidth: true }],
        },
        {
          title: 'Billing & Delivery Addresses',
          properties: addressProps,
        },
      ],
      lineItems:
        items.length > 0
          ? {
              title: 'Billed Line Items',
              items: items.map((li: any) => ({
                title: li.product_name_snapshot || li.product_name || li.variant_name || `Item #${li.id}`,
                quantity: li.quantity,
                rate: li.unit_price ? `₹ ${Number(li.unit_price).toFixed(2)}` : undefined,
                tax: li.tax_percent ? `${li.tax_percent}%` : li.tax_amount ? `₹ ${Number(li.tax_amount).toFixed(2)}` : undefined,
                amount: `₹ ${Number(li.total_amount || li.quantity * li.unit_price || 0).toFixed(2)}`,
              })),
            }
          : undefined,
      summary: {
        title: 'Invoice Totals',
        rows: [
          ...((item as any).subtotal !== undefined ? [{ label: 'Subtotal', value: `₹ ${Number((item as any).subtotal || 0).toFixed(2)}` }] : []),
          ...((item as any).tax_amount !== undefined ? [{ label: 'Tax Amount', value: `₹ ${Number((item as any).tax_amount || 0).toFixed(2)}` }] : []),
          { label: 'Total Payable', value: `₹ ${Number(item.total_amount || 0).toFixed(2)}`, isBold: true, color: '#2563eb' },
        ],
      },
      actions: [
        { label: 'Edit Invoice', icon: <Edit size={14} />, variant: 'primary', onClick: () => onEditInvoice(item.id) },
        { label: 'Convert from Order', icon: <ArrowRightLeft size={14} />, variant: 'secondary', onClick: () => setShowConvertModal(true) },
      ],
    };
  };

  return (
    <div style={{ padding: '0.75rem', minHeight: '100vh', boxSizing: 'border-box' }}>
      <DataListMobile<SalesInvoice>
        createButtonLabel="+ Create Invoice"
        onCreate={onOpenCreateModal}
        items={data}
        loading={loading}
        searchPlaceholder="Search by invoice number..."
        searchValue={searchVal}
        onSearchChange={setSearchVal}
        filterOptions={STATUS_TABS}
        selectedFilter={columnFilters.status || ''}
        onFilterChange={(status) => {
          const next = { ...columnFilters };
          if (status) next.status = status;
          else delete next.status;
          setColumnFilters(next);
        }}
        dateFilter={{
          selectedValue: columnFilters.invoice_date || '',
          onChange: (val) => {
            const next = { ...columnFilters };
            if (val) next.invoice_date = val;
            else delete next.invoice_date;
            setColumnFilters(next);
          },
          customStartDate: customDateStart,
          onCustomStartDateChange: setCustomDateStart,
          customEndDate: customDateEnd,
          onCustomEndDateChange: setCustomDateEnd,
        }}
        customFiltersContent={
          activeBranch === 'ALL' || isMultiBranch ? (
            <div style={{ marginTop: '0.75rem', marginBottom: '0.5rem' }}>
              <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 700, color: '#334155', marginBottom: '0.35rem' }}>Branch</label>
              <Select
                value={columnFilters?.business_code || ''}
                onChange={(val) => {
                  const next = { ...columnFilters };
                  if (val) next.business_code = val as string;
                  else delete next.business_code;
                  setColumnFilters(next);
                }}
                options={[
                  { value: '', label: 'All Branches' },
                  ...(availableBranches || []).map((b: any) => ({ value: b.code, label: `[${b.code}] ${b.name}` })),
                ]}
                placeholder="Select Branch"
              />
            </div>
          ) : undefined
        }
        keyExtractor={(item) => String(item.id)}
        cardProps={getCardProps}
        detailConfig={getDetailConfig}
        onItemClick={(inv) => { void fetchInvoiceDetails(inv.id); }}
        emptyState={{
          title: 'No invoices found',
          description: searchVal || columnFilters.status ? 'Try changing your search query or status filter.' : 'Create a new invoice or convert from an order.',
          actionLabel: '+ Create Invoice',
          onAction: onOpenCreateModal,
        }}
        pagination={{
          currentPage,
          totalCount: total,
          hasMore: data.length < total,
          onLoadMore: () => setCurrentPage && setCurrentPage(currentPage + 1),
        }}
      />

      {showConvertModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(15, 23, 42, 0.4)', backdropFilter: 'blur(8px)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 10005 }}>
          <div style={{ backgroundColor: '#ffffff', padding: '1.5rem', borderRadius: '12px', width: '90%', maxWidth: '400px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800 }}>Convert Sales Order</h3>
              <button onClick={() => setShowConvertModal(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer', color: '#94a3b8' }}>&times;</button>
            </div>
            <form onSubmit={triggerConvert} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#334155', marginBottom: '0.35rem' }}>Select Sales Order</label>
                <Select value={selectedOrderIdToConvert} onChange={(val) => setSelectedOrderIdToConvert(val as string)} options={salesOrders.map((o) => ({ value: String(o.id), label: `${o.order_number} (₹${o.total_amount})` }))} placeholder="Select Order" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
                <Button type="button" variant="secondary" onClick={() => setShowConvertModal(false)}>Cancel</Button>
                <Button type="submit" variant="primary">Convert</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
