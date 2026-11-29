import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { DataListMobile, DataListFilterOption, DataListCardProps, DataListDetailConfig, apiClient, Contacts3DIcon, MobileBottomBanner, Select, useBranch } from '@geeksman/core-ui';
import { ExternalLink, Layers, Edit, Eye, Zap } from 'lucide-react';
import { Quotation } from './QuotationList';
import { CreateWithMaxxMobileModal, useMaxxStatus } from './CreateWithMaxxAction';
import {
  getQuotationStatusBadgeStyle,
  formatQuotationStatus,
  QUOTATION_STATUS_TABS,
  QUOTATION_FILTER_OPTIONS,
  isQuotationConvertible,
} from '../utils/quotationStatus';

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
}

const STATUS_TABS: DataListFilterOption[] = [
  { label: 'All', value: '' },
  { label: 'New', value: 'NEW' },
  { label: 'Partially Processed', value: 'PARTIALLY_PROCESSED' },
  { label: 'Processed', value: 'PROCESSED' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Sent', value: 'SENT' },
  { label: 'Revised', value: 'REVISED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Declined', value: 'DECLINED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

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
}) => {
  const navigate = useNavigate();
  const { activeBranch, isMultiBranch, availableBranches } = useBranch();
  const { isMaxxEnabled } = useMaxxStatus();
  const [isActionModalOpen, setIsActionModalOpen] = useState(false);
  const [detailsCache, setDetailsCache] = useState<Record<number, any>>({});
  const [loadingDetails, setLoadingDetails] = useState<Record<number, boolean>>({});

  const handleCreateClick = () => {
    if (isMaxxEnabled) {
      setIsActionModalOpen(true);
    } else {
      navigate(`/sales-quotations/new${window.location.search}`);
    }
  };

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

  const fetchQuotationDetails = async (quotationId: number) => {
    if (detailsCache[quotationId] || loadingDetails[quotationId]) return;
    setLoadingDetails(prev => ({ ...prev, [quotationId]: true }));
    try {
      const res = await apiClient.get(`/sales/quotations/${quotationId}`);
      const qData = res.data?.data?.quotation || res.data?.data;
      const lines = res.data?.data?.lines || qData?.lines || qData?.items || [];
      
      let billing = qData?.billing_address_snapshot_json || qData?.billing_address;
      let shipping = qData?.shipping_address_snapshot_json || qData?.shipping_address;

      if (!billing && !shipping && qData?.customer_id) {
        try {
          const [orgRes, addrRes] = await Promise.allSettled([
            apiClient.get(`/contacts/organisations/${qData.customer_id}`),
            apiClient.get(`/contacts/organisations/${qData.customer_id}/addresses`)
          ]);
          
          let addrs: any[] = [];
          if (addrRes.status === 'fulfilled' && addrRes.value.data?.data) {
            const val = addrRes.value.data.data;
            if (Array.isArray(val)) addrs = val;
            else if (val.addresses && Array.isArray(val.addresses)) addrs = val.addresses;
          }
          if (addrs.length === 0 && orgRes.status === 'fulfilled' && orgRes.value.data?.data) {
            const orgData = orgRes.value.data.data;
            if (Array.isArray(orgData.addresses)) addrs = orgData.addresses;
            else if (orgData.address) billing = orgData.address;
          }

          if (addrs.length > 0) {
            const b = addrs.find((a: any) => a.type === 'BILLING' || a.is_default) || addrs[0];
            const s = addrs.find((a: any) => a.type === 'SHIPPING' || a.is_default) || addrs[0];
            if (b) billing = b;
            if (s) shipping = s;
          }
        } catch (e) {
          // ignore
        }
      }

      setDetailsCache(prev => ({
        ...prev,
        [quotationId]: {
          ...qData,
          lines,
          billing_address_snapshot_json: billing,
          shipping_address_snapshot_json: shipping,
        },
      }));
    } catch (err) {
      console.error('Failed to load quotation lines:', err);
    } finally {
      setLoadingDetails(prev => ({ ...prev, [quotationId]: false }));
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
          navigate(`/sales-quotations/${item.id}/edit${window.location.search}`);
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
                navigate(`/contacts-organisations/${item.customer_id}/360`);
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
                  navigate(`/contacts-organisations/${item.customer_id}/360`);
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
        onClick: () => navigate(`/sales-quotations/${item.id}/edit${window.location.search}`),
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

      {showVersionModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.4)',
          backdropFilter: 'blur(8px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 10005,
          padding: '1rem',
        }}>
          <div style={{
            backgroundColor: '#ffffff',
            padding: '1.25rem',
            borderRadius: '16px',
            width: '100%',
            maxWidth: '420px',
            maxHeight: '80vh',
            overflowY: 'auto',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800 }}>Versions - {selectedQuotationNum}</h3>
              <button
                onClick={() => setShowVersionModal(false)}
                style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: '#94a3b8' }}
              >
                &times;
              </button>
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {versionsList.map((ver) => (
                <div
                  key={ver.id}
                  onClick={() => {
                    setShowVersionModal(false);
                    navigate(`/sales-quotations/${ver.id}${window.location.search}`);
                  }}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    backgroundColor: ver.is_active ? '#f0fdf4' : '#f8fafc',
                    borderRadius: '10px',
                    border: ver.is_active ? '1px solid #bbf7d0' : '1px solid #e2e8f0',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700 }}>
                      Version {ver.version}{' '}
                      {ver.is_active && (
                        <span style={{ fontSize: '0.65rem', color: '#16a34a', backgroundColor: '#dcfce7', padding: '0.05rem 0.3rem', borderRadius: '4px', marginLeft: '0.4rem' }}>
                          Active
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#64748b' }}>
                      {ver.quotation_date ? new Date(ver.quotation_date).toLocaleDateString('en-GB') : '-'}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontWeight: 700 }}>₹ {Number(ver.total_amount || 0).toFixed(2)}</div>
                    <div style={{ fontSize: '0.7rem', color: '#475569' }}>{ver.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
