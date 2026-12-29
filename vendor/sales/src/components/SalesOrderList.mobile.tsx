import React from 'react';
import { DataListMobile, DataListFilterOption, DataListCardProps, DataListDetailConfig, Contacts3DIcon, Select } from '@geeksman/core-ui';
import { ExternalLink, MessageSquare, Edit, PauseCircle, PlayCircle } from 'lucide-react';
import { SalesOrder } from './SalesOrderList';
import { getCurrencySymbol } from '../utils/currency';

interface SalesOrderListMobileProps {
  data: SalesOrder[];
  total?: number;
  loading: boolean;
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  customDateStart?: string;
  setCustomDateStart?: (val: string) => void;
  customDateEnd?: string;
  setCustomDateEnd?: (val: string) => void;
  onOpenCreateModal: () => void;
  onOpenCreateOrgModal: () => void;
  onOpenCreateProductModal: () => void;
  onOpenCreateAddressModal: () => void;
  onOpenHoldModal: (order: SalesOrder) => void;
  onReleaseHold: (orderId: number) => void;
  onOpenChat?: (order: SalesOrder) => void;
  onRefresh?: () => void;
  onRefreshData?: () => void;
  activeBranch?: string;
  isMultiBranch?: boolean;
  availableBranches?: any[];
  onNavigate?: (path: string) => void;
  detailsCache?: Record<number, any>;
  loadingDetails?: Record<number, boolean>;
  fetchOrderDetails?: (orderId: number) => void;
  onMobileCreateClick?: () => void;
}

const parseAddressString = (val: any): string => {
  if (!val) return '';
  let obj = val;
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        obj = JSON.parse(trimmed);
      } catch {
        return trimmed;
      }
    } else {
      return trimmed;
    }
  }
  if (obj && typeof obj === 'object') {
    if (Array.isArray(obj)) return obj.map(item => parseAddressString(item)).filter(Boolean).join(' | ');
    if (obj.full_address && typeof obj.full_address === 'string') return obj.full_address;
    if (obj.address) return parseAddressString(obj.address);
    const parts = [
      obj.door_no || obj.doorNo || obj.flat_no || obj.building,
      obj.street || obj.street_name || obj.address_line1 || obj.line1 || obj.address1,
      obj.address_line2 || obj.line2 || obj.address2,
      obj.landmark,
      obj.area || obj.locality,
      obj.city || obj.town || obj.district,
      obj.state || obj.province,
      obj.postal_code || obj.pincode || obj.zip_code || obj.zip,
      obj.country,
    ].filter(v => typeof v === 'string' && v.trim().length > 0);
    if (parts.length > 0) return parts.join(', ');
    const genericParts = Object.entries(obj)
      .filter(([k, v]) => typeof v === 'string' && v.trim().length > 0 && !['id', 'created_at', 'updated_at', 'deleted_at', 'type', 'is_default'].includes(k))
      .map(([, v]) => (v as string).trim());
    if (genericParts.length > 0) return genericParts.join(', ');
  }
  return String(val || '').trim();
};

const getStatusBadgeStyle = (status: string) => {
  switch (status) {
    case 'NEW': return { bg: '#eff6ff', color: '#1d4ed8' };
    case 'ON_HOLD': return { bg: '#fffbeb', color: '#b45309' };
    case 'PROCESSING': return { bg: '#faf5ff', color: '#7e22ce' };
    case 'COMPLETED': return { bg: '#ecfdf5', color: '#047857' };
    case 'CANCELLED': return { bg: '#fef2f2', color: '#b91c1c' };
    default: return { bg: '#f1f5f9', color: '#475569' };
  }
};

const getFulfillmentBadgeStyle = (status: string) => {
  switch (status) {
    case 'DELIVERED': return { bg: '#f0fdf4', color: '#15803d' };
    case 'DELIVERING':
    case 'PARTIALLY_DELIVERED': return { bg: '#eef2ff', color: '#4338ca' };
    case 'PACKING': return { bg: '#f0f9ff', color: '#0369a1' };
    default: return { bg: '#f8fafc', color: '#64748b' };
  }
};

const getPaymentBadgeStyle = (status: string) => {
  switch (status) {
    case 'PAID': return { bg: '#ecfdf5', color: '#047857' };
    case 'PARTIALLY_PAID': return { bg: '#fffbeb', color: '#b45309' };
    case 'REFUNDED': return { bg: '#f8fafc', color: '#334155' };
    default: return { bg: '#fff1f2', color: '#be123c' };
  }
};

export const SalesOrderListMobile: React.FC<SalesOrderListMobileProps> = ({
  data,
  total = 0,
  loading,
  currentPage = 1,
  setCurrentPage,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  customDateStart = '',
  setCustomDateStart,
  customDateEnd = '',
  setCustomDateEnd,
  onOpenCreateModal,
  onOpenHoldModal,
  onReleaseHold,
  onOpenChat,
  activeBranch = '',
  isMultiBranch = false,
  availableBranches = [],
  onNavigate = (_path: string) => {},
  detailsCache = {},
  loadingDetails = {},
  fetchOrderDetails = (_orderId: number) => {},
  onMobileCreateClick,
}) => {
  const statusCounts: Record<string, number> = { NEW: 0, ON_HOLD: 0, PROCESSING: 0, COMPLETED: 0, CANCELLED: 0 };
  data.forEach(item => {
    const st = item.status || 'NEW';
    if (statusCounts[st] !== undefined) statusCounts[st] += 1;
  });

  const statusTabs: DataListFilterOption[] = [
    { label: 'All', value: '', count: total || data.length },
    { label: 'New', value: 'NEW', count: statusCounts.NEW || 0 },
    { label: 'On Hold', value: 'ON_HOLD', count: statusCounts.ON_HOLD || 0 },
    { label: 'Processing', value: 'PROCESSING', count: statusCounts.PROCESSING || 0 },
    { label: 'Completed', value: 'COMPLETED', count: statusCounts.COMPLETED || 0 },
    { label: 'Cancelled', value: 'CANCELLED', count: statusCounts.CANCELLED || 0 },
  ];

  const getCardProps = (item: SalesOrder, index: number): DataListCardProps => {
    const badgeStyle = getStatusBadgeStyle(item.status || 'NEW');
    const currency = getCurrencySymbol(item.currency_code);
    const fulfillStyle = getFulfillmentBadgeStyle(item.fulfillment_status || 'UNFULFILLED');
    const payStyle = getPaymentBadgeStyle(item.payment_status || 'UNPAID');

    const cardActions: DataListCardProps['actions'] = [
      {
        label: 'Edit',
        icon: <Edit size={12} />,
        onClick: (e) => {
          e.stopPropagation();
          onNavigate(`/sales-orders/${item.id}/edit${window.location.search}`);
        },
      },
    ];

    if (item.status === 'ON_HOLD') {
      cardActions.unshift({
        label: 'Release',
        icon: <PlayCircle size={12} />,
        variant: 'primary',
        onClick: (e) => {
          e.stopPropagation();
          onReleaseHold(item.id);
        },
      });
    } else if (item.status === 'NEW' || item.status === 'PROCESSING') {
      cardActions.unshift({
        label: 'Hold',
        icon: <PauseCircle size={12} />,
        onClick: (e) => {
          e.stopPropagation();
          onOpenHoldModal(item);
        },
      });
    }

    if (onOpenChat) {
      cardActions.push({
        label: 'Chat',
        icon: <MessageSquare size={12} />,
        onClick: (e) => {
          e.stopPropagation();
          onOpenChat(item);
        },
      });
    }

    return {
      serialNumber: index + 1,
      title: item.order_number,
      badge: { label: item.status || 'NEW', bg: badgeStyle.bg, color: badgeStyle.color },
      subtitle: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Contacts3DIcon size={18} />
          {item.customer_id ? (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onNavigate(`/contacts-organisations/${item.customer_id}/360`);
              }}
              style={{
                color: '#2563eb',
                fontWeight: 600,
                textDecoration: 'underline',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '2px',
              }}
            >
              {item.customer_name_snapshot || `Customer #${item.customer_id}`}
              <ExternalLink size={11} style={{ opacity: 0.7 }} />
            </span>
          ) : (
            <span style={{ fontWeight: 600, color: '#334155' }}>
              {item.customer_name_snapshot || '-'}
            </span>
          )}
        </span>
      ),
      tags: [
        ...(activeBranch === 'ALL' || isMultiBranch ? [{
          label: `[${item.business_code || 'HQ'}]`,
          bg: '#eff6ff',
          color: '#2563eb',
        }] : []),
        { label: item.fulfillment_status || 'UNFULFILLED', bg: fulfillStyle.bg, color: fulfillStyle.color },
        { label: item.payment_status || 'UNPAID', bg: payStyle.bg, color: payStyle.color },
      ],
      footerLeft: item.order_date ? new Date(item.order_date).toLocaleDateString('en-GB') : '-',
      footerRight: `${currency} ${Number(item.total_amount || 0).toFixed(2)}`,
      actions: cardActions,
    };
  };

  const getDetailConfig = (baseItem: SalesOrder): DataListDetailConfig => {
    const item = detailsCache[baseItem.id] || baseItem;
    const badgeStyle = getStatusBadgeStyle(item.status || 'NEW');
    const currency = getCurrencySymbol(item.currency_code);
    const lines: any[] = item.lines || item.items || [];

    const sections: DataListDetailConfig['sections'] = [
      {
        title: 'Order Overview',
        properties: [
          { label: 'Order Date', value: item.order_date ? new Date(item.order_date).toLocaleDateString('en-GB') : '-' },
          ...(activeBranch === 'ALL' || isMultiBranch ? [{ label: 'Branch', value: `[${item.business_code || 'HQ'}]` }] : []),
          { label: 'Total Amount', value: `${currency} ${Number(item.total_amount || 0).toFixed(2)}` },
          { label: 'Subtotal', value: `${currency} ${Number(item.subtotal || 0).toFixed(2)}` },
          { label: 'Tax Amount', value: `${currency} ${Number(item.tax_amount || 0).toFixed(2)}` },
          { label: 'Currency', value: item.currency_code || 'INR' },
          { label: 'Fulfillment Status', value: item.fulfillment_status || 'UNFULFILLED' },
          { label: 'Payment Status', value: item.payment_status || 'UNPAID' },
        ],
      },
      {
        title: 'Customer Information',
        properties: [
          { label: 'Customer Name', value: item.customer_name_snapshot || `Customer #${item.customer_id}`, fullWidth: true },
        ],
      },
    ];

    const billingAddr = parseAddressString(item.billing_address_snapshot_json || (item as any).billing_address);
    const shippingAddr = parseAddressString(item.shipping_address_snapshot_json || (item as any).shipping_address || (item as any).delivery_address);
    const fallbackAddr = parseAddressString((item as any).address || (item as any).customer_address);

    const addressProps: Array<{ label: string; value: React.ReactNode; fullWidth?: boolean }> = [];
    if (billingAddr) addressProps.push({ label: 'Billing Address', value: billingAddr, fullWidth: true });
    if (shippingAddr) addressProps.push({ label: 'Shipping Address', value: shippingAddr, fullWidth: true });
    if (!billingAddr && !shippingAddr && fallbackAddr) addressProps.push({ label: 'Customer Address', value: fallbackAddr, fullWidth: true });
    if (addressProps.length === 0) {
      addressProps.push({
        label: 'Billing & Delivery Address',
        value: loadingDetails[baseItem.id] ? 'Loading address...' : 'No address recorded',
        fullWidth: true,
      });
    }

    sections.push({ title: 'Billing & Delivery Addresses', properties: addressProps });
    if (item.status === 'ON_HOLD') {
      sections.push({
        title: 'Hold Information',
        properties: [
          { label: 'Hold Reason', value: item.hold_reason ? item.hold_reason.replace(/_/g, ' ') : '-' },
          { label: 'Hold Notes', value: item.hold_notes || '-', fullWidth: true },
        ],
      });
    }
    if (item.notes) {
      sections.push({ title: 'Notes', properties: [{ label: 'Notes', value: item.notes, fullWidth: true }] });
    }

    const detailActions: DataListDetailConfig['actions'] = [
      {
        label: 'Edit Order',
        icon: <Edit size={14} />,
        variant: 'primary',
        onClick: () => onNavigate(`/sales-orders/${item.id}/edit${window.location.search}`),
      },
    ];
    if (item.status === 'ON_HOLD') {
      detailActions.unshift({ label: 'Release Hold', icon: <PlayCircle size={14} />, variant: 'primary', onClick: () => onReleaseHold(item.id) });
    } else if (item.status === 'NEW' || item.status === 'PROCESSING') {
      detailActions.push({ label: 'Put on Hold', icon: <PauseCircle size={14} />, variant: 'secondary', onClick: () => onOpenHoldModal(item) });
    }
    if (onOpenChat) {
      detailActions.push({ label: 'Chat & Notes', icon: <MessageSquare size={14} />, variant: 'secondary', onClick: () => onOpenChat(item) });
    }

    return {
      title: item.order_number,
      subtitle: item.customer_name_snapshot ? `Customer: ${item.customer_name_snapshot}` : undefined,
      badge: (
        <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 6px', borderRadius: '4px', backgroundColor: badgeStyle.bg, color: badgeStyle.color }}>
          {item.status || 'NEW'}
        </span>
      ),
      sections,
      lineItems: lines.length > 0 ? {
        title: 'Ordered Products',
        items: lines.map((li: any) => ({
          title: li.product_name_snapshot || li.product_name || li.variant_name_snapshot || li.variant_name || `Item #${li.line_no || li.id}`,
          subtitle: li.sku ? `SKU: ${li.sku}` : (li.sku_snapshot ? `SKU: ${li.sku_snapshot}` : (li.hsn_code_snapshot ? `HSN: ${li.hsn_code_snapshot}` : undefined)),
          quantity: li.quantity,
          rate: li.unit_price ? `${currency} ${Number(li.unit_price).toFixed(2)}` : undefined,
          tax: li.tax_amount ? `${currency} ${Number(li.tax_amount).toFixed(2)}` : (li.tax_percent ? `${li.tax_percent}%` : undefined),
          amount: `${currency} ${Number(li.line_total || li.total_amount || (li.quantity * li.unit_price) || 0).toFixed(2)}`,
        })),
      } : (loadingDetails[baseItem.id] ? { title: 'Ordered Products', items: [{ title: 'Loading products...' }] } : undefined),
      summary: {
        title: 'Financial Breakdown',
        rows: [
          { label: 'Subtotal', value: `${currency} ${Number(item.subtotal || 0).toFixed(2)}` },
          { label: 'Tax Amount', value: `${currency} ${Number(item.tax_amount || 0).toFixed(2)}` },
          { label: 'Grand Total', value: `${currency} ${Number(item.total_amount || 0).toFixed(2)}`, isBold: true, color: '#2563eb' },
        ],
      },
      actions: detailActions,
    };
  };

  return (
    <div style={{ padding: '0.75rem', minHeight: '100vh', boxSizing: 'border-box' }}>
      <DataListMobile<SalesOrder>
        createButtonLabel="+ Create Order"
        onCreate={onMobileCreateClick || onOpenCreateModal}
        items={data}
        loading={loading}
        searchPlaceholder="Search by order number or customer..."
        searchValue={searchVal}
        onSearchChange={setSearchVal}
        filterOptions={statusTabs}
        selectedFilter={columnFilters.status || ''}
        onFilterChange={(status) => {
          const next = { ...columnFilters };
          if (status) next.status = status;
          else delete next.status;
          setColumnFilters(next);
        }}
        dateFilter={{
          selectedValue: columnFilters.order_date || '',
          onChange: (val) => {
            const next = { ...columnFilters };
            if (val) next.order_date = val;
            else delete next.order_date;
            setColumnFilters(next);
          },
          customStartDate: customDateStart,
          onCustomStartDateChange: setCustomDateStart,
          customEndDate: customDateEnd,
          onCustomEndDateChange: setCustomDateEnd,
        }}
        customFiltersContent={(activeBranch === 'ALL' || isMultiBranch) ? (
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
        ) : undefined}
        keyExtractor={(item) => String(item.id)}
        cardProps={getCardProps}
        detailConfig={getDetailConfig}
        onItemClick={(order) => fetchOrderDetails(order.id)}
        emptyState={{
          title: 'No sales orders found',
          description: searchVal || columnFilters.status ? 'Try changing your search keywords or filter.' : 'Create your first sales order to get started.',
          actionLabel: '+ Create Order',
          onAction: onMobileCreateClick || onOpenCreateModal,
        }}
        pagination={{
          currentPage,
          totalCount: total,
          hasMore: data.length < total,
          onLoadMore: () => setCurrentPage && setCurrentPage(currentPage + 1),
        }}
      />
    </div>
  );
};
