import React, { useState, useMemo } from 'react';
import { DataListMobile, DataListCardProps, DataListDetailConfig, Contacts3DIcon, MobileBottomBanner, Select } from '@geeksman/core-ui';
import { ExternalLink, Layers, Edit, Eye, Zap } from 'lucide-react';
import { Quotation } from './QuotationList';
import { CreateWithMaxxMobileModal } from './CreateWithMaxxAction';
import { QuotationVersionsMobileModal, MOBILE_QUOTATION_STATUS_TABS as STATUS_TABS } from './QuotationVersionsMobileModal';
import { parseAddressString } from '../utils/addressParser';
import { getQuotationStatusBadgeStyle, formatQuotationStatus, QUOTATION_FILTER_OPTIONS, isQuotationConvertible } from '../utils/quotationStatus';

interface QuotationListMobileProps {
  data: Quotation[];
  total?: number;
  statusCounts?: Record<string, number>;
  loading: boolean;
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  pageSize?: number;
  onRefresh?: () => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  customDateStart?: string;
  setCustomDateStart?: (val: string) => void;
  customDateEnd?: string;
  setCustomDateEnd?: (val: string) => void;
  organisations: any[];
  orgMap?: Record<string, { name: string }>;
  handleViewVersions: (number: string) => void;
  showVersionModal: boolean;
  setShowVersionModal: (show: boolean) => void;
  selectedQuotationNum: string;
  versionsList: Quotation[];
  onOpenCreateModal?: () => void;
  onOpenConvertModal?: (quotation: Quotation) => void;
  activeBranch?: any;
  isMultiBranch?: boolean;
  availableBranches?: any[];
  isMaxxEnabled?: boolean;
  detailsCache?: Record<number, any>;
  loadingDetails?: Record<number, boolean>;
  fetchQuotationDetails?: (quotationId: number) => void;
  onNavigate?: (path: string) => void;
}

export const QuotationListMobile: React.FC<QuotationListMobileProps> = ({
  data,
  total = 0,
  statusCounts,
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
  organisations,
  orgMap,
  handleViewVersions,
  showVersionModal,
  setShowVersionModal,
  selectedQuotationNum,
  versionsList,
  onRefresh,
  onOpenConvertModal,
  activeBranch,
  isMultiBranch,
  availableBranches = [],
  isMaxxEnabled = false,
  detailsCache = {},
  loadingDetails = {},
  fetchQuotationDetails = () => {},
  onNavigate,
}) => {
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);

  const handleCreateClick = () => {
    if (isMaxxEnabled) {
      setIsActionModalOpen(true);
    } else {
      onNavigate?.(`/sales-quotations/new${window.location.search}`);
    }
  };

  const getStatusBadgeStyle = (statusVal: string) => {
    return getQuotationStatusBadgeStyle(statusVal || 'NEW');
  };

  const getCardProps = (item: Quotation, index?: number): DataListCardProps => {
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const customerName = item.customer_name_snapshot || orgMap?.[item.customer_id]?.name || (org ? org.name : (item.customer_id ? `Customer #${item.customer_id}` : '-'));
    const badgeStyle = getStatusBadgeStyle(item.status);
    const serialNo = ((currentPage - 1) * pageSize) + (index !== undefined ? index + 1 : 1);

    const cardActions: DataListCardProps['actions'] = [];

    if (onOpenConvertModal && isQuotationConvertible(item.status)) {
      cardActions.push({
        label: 'Convert',
        icon: <Zap size={12} />,
        variant: 'primary',
        onClick: (e) => {
          e.stopPropagation();
          onOpenConvertModal(item);
        },
      });
    }

    cardActions.push(
      {
        label: 'Versions',
        icon: <Layers size={12} />,
        onClick: (e) => {
          e.stopPropagation();
          handleViewVersions(item.quotation_number);
        },
      },
      {
        label: 'Edit',
        icon: <Edit size={12} />,
        onClick: (e) => {
          e.stopPropagation();
          onNavigate?.(`/sales-quotations/${item.id}/edit${window.location.search}`);
        },
      }
    );

    return {
      serialNumber: serialNo,
      title: `${item.quotation_number} (v${item.version})`,
      badge: {
        label: formatQuotationStatus(item.status),
        bg: badgeStyle.bg,
        color: badgeStyle.color,
      },
      subtitle: (
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <Contacts3DIcon size={18} />
          {item.customer_id ? (
            <span
              onClick={(e) => {
                e.stopPropagation();
                onNavigate?.(`/contacts-organisations/${item.customer_id}/360`);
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
              {customerName}
              <ExternalLink size={11} style={{ opacity: 0.7 }} />
            </span>
          ) : (
            <span style={{ fontWeight: 600, color: '#334155' }}>
              {customerName}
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
      ],
      footerLeft: item.quotation_date ? new Date(item.quotation_date).toLocaleDateString('en-GB') : '-',
      footerRight: `₹ ${Number(item.total_amount || 0).toFixed(2)}`,
      actions: cardActions,
    };
  };

  const getDetailConfig = (baseItem: Quotation): DataListDetailConfig => {
    if (!detailsCache[baseItem.id] && !loadingDetails[baseItem.id]) {
      fetchQuotationDetails(baseItem.id);
    }
    const item = detailsCache[baseItem.id] || baseItem;
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const customerName = item.customer_name_snapshot || (org ? org.name : (item.customer_id ? `Customer #${item.customer_id}` : '-'));
    const badgeStyle = getStatusBadgeStyle(item.status);
    const lines: any[] = item.lines || (item as any).items || [];

    const sections: DataListDetailConfig['sections'] = [
      {
        title: 'Quotation Overview',
        properties: [
          { label: 'Quotation Number', value: item.quotation_number },
          { label: 'Version', value: `v${item.version} ${item.is_active ? '(Active)' : ''}` },
          { label: 'Quotation Date', value: item.quotation_date ? new Date(item.quotation_date).toLocaleDateString('en-GB') : '-' },
          { label: 'Valid Until', value: (item as any).valid_until ? new Date((item as any).valid_until).toLocaleDateString('en-GB') : '-' },
          { label: 'Total Amount', value: `₹ ${Number(item.total_amount || 0).toFixed(2)}` },
          { label: 'Status', value: formatQuotationStatus(item.status) },
        ],
      },
      {
        title: 'Customer Information',
        properties: [
          {
            label: 'Customer Organisation',
            value: item.customer_id ? (
              <span
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate?.(`/contacts-organisations/${item.customer_id}/360`);
                }}
                style={{
                  color: '#2563eb',
                  fontWeight: 600,
                  textDecoration: 'underline',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '4px',
                  cursor: 'pointer',
                }}
              >
                <Contacts3DIcon size={16} />
                <span>{customerName}</span>
                <ExternalLink size={12} style={{ opacity: 0.7 }} />
              </span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Contacts3DIcon size={16} />
                <span>{customerName}</span>
              </span>
            ),
            fullWidth: true,
          },
        ],
      },
    ];

    const billingAddr = parseAddressString(item.billing_address_snapshot_json || (item as any).billing_address);
    const shippingAddr = parseAddressString(item.shipping_address_snapshot_json || (item as any).shipping_address || (item as any).delivery_address);
    const fallbackAddr = parseAddressString((item as any).address || (item as any).customer_address || (org ? (org.address || org.billing_address) : undefined));

    const addressProps: Array<{ label: string; value: React.ReactNode; fullWidth?: boolean }> = [];
    if (billingAddr) {
      addressProps.push({ label: 'Billing Address', value: billingAddr, fullWidth: true });
    }
    if (shippingAddr) {
      addressProps.push({ label: 'Shipping Address', value: shippingAddr, fullWidth: true });
    }
    if (!billingAddr && !shippingAddr && fallbackAddr) {
      addressProps.push({ label: 'Customer Address', value: fallbackAddr, fullWidth: true });
    }
    if (addressProps.length === 0) {
      addressProps.push({
        label: 'Billing & Delivery Address',
        value: loadingDetails[baseItem.id] ? 'Loading address...' : 'No address recorded',
        fullWidth: true,
      });
    }

    sections.push({
      title: 'Billing & Delivery Addresses',
      properties: addressProps,
    });

    if ((item as any).notes || (item as any).terms_and_conditions) {
      sections.push({
        title: 'Terms & Notes',
        properties: [
          ...((item as any).notes ? [{ label: 'Notes', value: (item as any).notes, fullWidth: true }] : []),
          ...((item as any).terms_and_conditions ? [{ label: 'Terms', value: (item as any).terms_and_conditions, fullWidth: true }] : []),
        ],
      });
    }

    const detailActions: DataListDetailConfig['actions'] = [];
    if (onOpenConvertModal && isQuotationConvertible(item.status)) {
      detailActions.push({
        label: 'Convert to Sales Order',
        icon: <Zap size={14} />,
        variant: 'primary',
        onClick: () => onOpenConvertModal(item),
      });
    }
    detailActions.push(
      {
        label: 'Edit Quotation',
        icon: <Edit size={14} />,
        variant: 'primary',
        onClick: () => onNavigate?.(`/sales-quotations/${item.id}/edit${window.location.search}`),
      },
      {
        label: 'Versions History',
        icon: <Layers size={14} />,
        variant: 'secondary',
        onClick: () => handleViewVersions(item.quotation_number),
      },
    );

    return {
      title: `${item.quotation_number} (v${item.version})`,
      subtitle: org ? `Customer: ${org.name}` : undefined,
      badge: (
        <span style={{
          fontSize: '0.65rem',
          fontWeight: 700,
          padding: '2px 6px',
          borderRadius: '4px',
          backgroundColor: badgeStyle.bg,
          color: badgeStyle.color,
        }}>
          {item.status}
        </span>
      ),
      sections,
      lineItems: lines.length > 0 ? {
        title: 'Quoted Items',
        items: lines.map((li: any) => ({
          title: li.product_name_snapshot || li.product_name || li.variant_name_snapshot || li.variant_name || `Item #${li.id}`,
          subtitle: li.sku ? `SKU: ${li.sku}` : (li.sku_snapshot ? `SKU: ${li.sku_snapshot}` : undefined),
          quantity: li.quantity,
          rate: li.unit_price ? `₹ ${Number(li.unit_price).toFixed(2)}` : undefined,
          tax: li.tax_percent ? `${li.tax_percent}%` : (li.tax_amount ? `₹ ${Number(li.tax_amount).toFixed(2)}` : undefined),
          amount: `₹ ${Number(li.line_total || li.total_amount || (li.quantity * li.unit_price) || 0).toFixed(2)}`,
        })),
      } : (loadingDetails[baseItem.id] ? {
        title: 'Quoted Items',
        items: [{
          title: 'Loading products...',
        }]
      } : undefined),
      summary: {
        title: 'Quotation Value',
        rows: [
          ...((item as any).subtotal !== undefined ? [{ label: 'Subtotal', value: `₹ ${Number((item as any).subtotal || 0).toFixed(2)}` }] : []),
          ...((item as any).tax_amount !== undefined ? [{ label: 'Tax Amount', value: `₹ ${Number((item as any).tax_amount || 0).toFixed(2)}` }] : []),
          { label: 'Total Amount', value: `₹ ${Number(item.total_amount || 0).toFixed(2)}`, isBold: true, color: '#2563eb' },
        ],
      },
      actions: detailActions,
    };
  };

  const mobileFilterOptions = useMemo(() => {
    return STATUS_TABS.map(tab => {
      const count = tab.value ? (statusCounts?.[tab.value] ?? 0) : (statusCounts?.['ALL'] ?? total);
      return {
        ...tab,
        label: `${tab.label} (${count})`
      };
    });
  }, [statusCounts, total]);

  return (
    <div style={{ padding: '0.75rem', minHeight: '100vh', boxSizing: 'border-box' }}>
      <DataListMobile<Quotation>
        onCreate={handleCreateClick}
        items={data}
        loading={loading}
        searchPlaceholder="Search by quotation number..."
        searchValue={searchVal}
        onSearchChange={setSearchVal}
        filterOptions={mobileFilterOptions}
        selectedFilter={columnFilters.status || ''}
        onFilterChange={(status) => {
          const next = { ...columnFilters };
          if (status) next.status = status;
          else delete next.status;
          setColumnFilters(next);
        }}
        dateFilter={{
          selectedValue: columnFilters.quotation_date || '',
          onChange: (val) => {
            const next = { ...columnFilters };
            if (val) next.quotation_date = val;
            else delete next.quotation_date;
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
        onItemClick={(q) => fetchQuotationDetails(q.id)}
        emptyState={{
          title: 'No quotations found',
          description: searchVal || columnFilters.status ? 'Try adjusting your search query or status filter.' : 'Create a new quotation to get started.',
          actionLabel: '+ Create Quotation',
          onAction: handleCreateClick,
        }}
        pagination={{
          currentPage,
          totalCount: total,
          hasMore: data.length < total,
          onLoadMore: () => setCurrentPage && setCurrentPage(currentPage + 1),
        }}
      />

      {/* Mobile Create or Sync Modal */}
      <CreateWithMaxxMobileModal
        isOpen={isActionModalOpen}
        onClose={() => setIsActionModalOpen(false)}
        entityType="quotations"
        createLabel="Create Quotation"
        createPath="/sales-quotations/new"
        organisations={organisations}
        onRefresh={onRefresh}
      />

      <QuotationVersionsMobileModal
        isOpen={showVersionModal}
        onClose={() => setShowVersionModal(false)}
        selectedQuotationNum={selectedQuotationNum}
        versionsList={versionsList}
        onSelectVersion={(verId) => {
          setShowVersionModal(false);
          onNavigate?.(`/sales-quotations/${verId}${window.location.search}`);
        }}
      />
    </div>
  );
};
