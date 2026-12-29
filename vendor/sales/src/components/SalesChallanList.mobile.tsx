import React from 'react';
import { DataListMobile, DataListFilterOption, DataListCardProps, DataListDetailConfig, Select } from '@geeksman/core-ui';
import { Edit, Trash2 } from 'lucide-react';
import { SalesChallan } from './SalesChallanList';

interface SalesChallanListMobileProps {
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
  customDateStart?: string;
  setCustomDateStart?: (val: string) => void;
  customDateEnd?: string;
  setCustomDateEnd?: (val: string) => void;
  onOpenCreateModal: () => void;
  organisations: any[];
  variants: any[];
  salesOrders: any[];
  selectedIds: Set<number>;
  setSelectedIds: (ids: Set<any>) => void;
  handleDeleteRow: (id: number) => void;
  handleDeleteSelected: () => void;
  detailsCache?: Record<number, any>;
  loadingDetails?: Record<number, boolean>;
  fetchChallanDetails?: (challanId: number) => void;
  activeBranch?: string;
  isMultiBranch?: boolean;
  availableBranches?: any[];
  onNavigate?: (path: string) => void;
}

const STATUS_TABS: DataListFilterOption[] = [
  { label: 'All', value: '' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Dispatched', value: 'DISPATCHED' },
  { label: 'Delivered', value: 'DELIVERED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const SalesChallanListMobile: React.FC<SalesChallanListMobileProps> = ({
  data,
  total,
  loading,
  currentPage,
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
  organisations,
  handleDeleteRow,
  detailsCache = {},
  loadingDetails = {},
  fetchChallanDetails = (_challanId: number) => {},
  activeBranch = '',
  isMultiBranch = false,
  availableBranches = [],
  onNavigate = (_path: string) => {},
}) => {

  const parseAddressString = (val: any): string => {
    if (!val) return '';
    let obj = val;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (!trimmed) return '';
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          obj = JSON.parse(trimmed);
        } catch (e) {
          return trimmed;
        }
      } else {
        return trimmed;
      }
    }
    if (obj && typeof obj === 'object') {
      if (Array.isArray(obj)) {
        const parsedArray = obj.map(item => parseAddressString(item)).filter(Boolean);
        return parsedArray.join(' | ');
      }
      if (obj.full_address && typeof obj.full_address === 'string') {
        return obj.full_address;
      }
      if (obj.address) {
        return parseAddressString(obj.address);
      }
      const parts = [
        obj.door_no || obj.doorNo || obj.flat_no || obj.building,
        obj.street || obj.street_name || obj.address_line1 || obj.line1 || obj.address1,
        obj.address_line2 || obj.line2 || obj.address2,
        obj.landmark,
        obj.area || obj.locality,
        obj.city || obj.town || obj.district,
        obj.state || obj.province,
        obj.postal_code || obj.pincode || obj.zip_code || obj.zip,
        obj.country
      ].filter(v => typeof v === 'string' && (v as string).trim().length > 0);

      if (parts.length > 0) return parts.join(', ');

      const genericParts = Object.entries(obj)
        .filter(([k, v]) => typeof v === 'string' && (v as string).trim().length > 0 && !['id', 'created_at', 'updated_at', 'deleted_at', 'type', 'is_default'].includes(k))
        .map(([, v]) => (v as string).trim());
      if (genericParts.length > 0) return genericParts.join(', ');
    }
    return String(val || '').trim();
  };

  const getStatusBadgeStyle = (statusVal: string) => {
    switch (statusVal) {
      case 'DRAFT':
        return { bg: '#eff6ff', color: '#1d4ed8' };
      case 'DISPATCHED':
        return { bg: '#fffbeb', color: '#b45309' };
      case 'DELIVERED':
        return { bg: '#ecfdf5', color: '#047857' };
      case 'CANCELLED':
        return { bg: '#fef2f2', color: '#b91c1c' };
      default:
        return { bg: '#f1f5f9', color: '#475569' };
    }
  };

  const getCardProps = (row: SalesChallan, index?: number): DataListCardProps => {
    const org = organisations.find((o) => String(o.id) === String(row.customer_id));
    const badge = getStatusBadgeStyle(row.status);
    const serialNo = ((currentPage - 1) * pageSize) + (index !== undefined ? index + 1 : 1);

    return {
      serialNumber: serialNo,
      title: row.challan_number || `CH-${row.id}`,
      badge: {
        label: row.status || 'DRAFT',
        bg: badge.bg,
        color: badge.color,
      },
      subtitle: (
        <span>
          <strong>Customer:</strong> {org ? org.name : (row.customer_id || '-')}
        </span>
      ),
      tags: [
        ...(activeBranch === 'ALL' || isMultiBranch ? [{
          label: `[${row.business_code || 'HQ'}]`,
          bg: '#eff6ff',
          color: '#2563eb',
        }] : []),
      ],
      footerLeft: row.challan_date ? new Date(row.challan_date).toLocaleDateString('en-GB') : '-',

      actions: [
        {
          label: 'Edit',
          icon: <Edit size={12} />,
          onClick: (e) => {
            e.stopPropagation();
            onNavigate(`/sales-challans/${row.id}/edit${window.location.search}`);
          },
        },
        {
          label: 'Delete',
          icon: <Trash2 size={12} />,
          variant: 'danger',
          onClick: (e) => {
            e.stopPropagation();
            handleDeleteRow(row.id);
          },
        },
      ],
    };
  };

  const getDetailConfig = (baseRow: SalesChallan): DataListDetailConfig => {
    if (!detailsCache[baseRow.id] && !loadingDetails[baseRow.id]) {
      fetchChallanDetails(baseRow.id);
    }
    const row = detailsCache[baseRow.id] || baseRow;
    const org = organisations.find((o) => String(o.id) === String(row.customer_id));
    const badge = getStatusBadgeStyle(row.status);
    const items: any[] = row.items || row.lines || (row as any).items || [];

    const shippingAddr = parseAddressString(row.shipping_address || (row as any).shipping_address_snapshot_json || (row as any).delivery_address);
    const billingAddr = parseAddressString(row.billing_address || (row as any).billing_address_snapshot_json);
    const fallbackAddr = parseAddressString((row as any).address || (row as any).customer_address || (org ? (org.address || org.billing_address) : undefined));

    const addressProps: Array<{ label: string; value: React.ReactNode; fullWidth?: boolean }> = [];
    if (shippingAddr) {
      addressProps.push({ label: 'Shipping / Delivery Address', value: shippingAddr, fullWidth: true });
    }
    if (billingAddr) {
      addressProps.push({ label: 'Billing Address', value: billingAddr, fullWidth: true });
    }
    if (!shippingAddr && !billingAddr && fallbackAddr) {
      addressProps.push({ label: 'Customer Address', value: fallbackAddr, fullWidth: true });
    }
    if (addressProps.length === 0) {
      addressProps.push({
        label: 'Delivery & Customer Address',
        value: loadingDetails[baseRow.id] ? 'Loading address...' : 'No address recorded',
        fullWidth: true,
      });
    }

    const sections: DataListDetailConfig['sections'] = [
      {
        title: 'Challan Overview',
        properties: [
          { label: 'Challan Number', value: row.challan_number || `CH-${row.id}` },
          ...(activeBranch === 'ALL' || isMultiBranch ? [{ label: 'Branch', value: `[${row.business_code || 'HQ'}]` }] : []),
          { label: 'Challan Date', value: row.challan_date ? new Date(row.challan_date).toLocaleDateString('en-GB') : '-' },
          { label: 'Status', value: row.status || 'DRAFT' },
          { label: 'Sales Order Ref', value: row.sales_order_id ? `#${row.sales_order_id}` : '-' },
          { label: 'Transporter', value: (row as any).transporter_name || '-' },
          { label: 'Vehicle Number', value: (row as any).vehicle_number || '-' },
          { label: 'LR / Tracking #', value: (row as any).lr_number || '-' },
        ],
      },
      {
        title: 'Customer & Delivery Info',
        properties: [
          { label: 'Customer Name', value: org ? org.name : (row.customer_id || '-'), fullWidth: true },
          ...addressProps,
        ],
      },
    ];

    if ((row as any).notes) {
      sections.push({
        title: 'Notes',
        properties: [{ label: 'Notes', value: (row as any).notes, fullWidth: true }],
      });
    }

    const detailActions: DataListDetailConfig['actions'] = [
      {
        label: 'Edit Challan',
        icon: <Edit size={14} />,
        variant: 'primary',
        onClick: () => onNavigate(`/sales-challans/${row.id}/edit${window.location.search}`),
      },
      {
        label: 'Delete',
        icon: <Trash2 size={14} />,
        variant: 'danger',
        onClick: () => handleDeleteRow(row.id),
      },
    ];

    return {
      title: row.challan_number || `CH-${row.id}`,
      subtitle: org ? `Customer: ${org.name}` : undefined,
      badge: (
        <span style={{
          fontSize: '0.65rem',
          fontWeight: 700,
          padding: '2px 6px',
          borderRadius: '4px',
          backgroundColor: badge.bg,
          color: badge.color,
        }}>
          {row.status || 'DRAFT'}
        </span>
      ),
      sections,
      lineItems: items.length > 0 ? {
        title: 'Dispatched Products',
        items: items.map((li: any) => ({
          title: li.product_name_snapshot || li.product_name || li.variant_name || `Item #${li.id}`,
          quantity: li.quantity,
          subtitle: li.uom || li.unit ? `Unit: ${li.uom || li.unit}` : undefined,
        })),
      } : (loadingDetails[baseRow.id] ? {
        title: 'Dispatched Products',
        items: [{
          title: 'Loading dispatched items...',
        }]
      } : undefined),
      actions: detailActions,
    };
  };

  return (
    <div style={{ padding: '0.75rem', minHeight: '100vh', boxSizing: 'border-box' }}>
      <DataListMobile<SalesChallan>
        createButtonLabel="+ Create Challan"
        onCreate={onOpenCreateModal}
        items={data}
        loading={loading}
        searchPlaceholder="Search challan number..."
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
          selectedValue: columnFilters.challan_date || '',
          onChange: (val) => {
            const next = { ...columnFilters };
            if (val) next.challan_date = val;
            else delete next.challan_date;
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
                ...(availableBranches || []).map((b: any) => ({ value: b.code, label: `[${b.code}] ${b.name}` }))
              ]}
              placeholder="Select Branch"
            />
          </div>
        ) : undefined}
        keyExtractor={(item) => String(item.id)}
        cardProps={getCardProps}
        detailConfig={getDetailConfig}
        onItemClick={(ch) => fetchChallanDetails(ch.id)}
        emptyState={{
          title: 'No sales challans found',
          description: searchVal || columnFilters.status ? 'Try changing search keywords or status filter.' : 'Create a delivery challan to track goods shipment.',
          actionLabel: '+ Create Challan',
          onAction: onOpenCreateModal,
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
