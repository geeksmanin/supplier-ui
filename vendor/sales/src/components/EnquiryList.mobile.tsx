import React from 'react';
import { useNavigate } from 'react-router-dom';
import { DataListMobile, DataListFilterOption, DataListCardProps, DataListDetailConfig } from '@geeksman/core-ui';
import { Edit } from 'lucide-react';
import { Enquiry } from './EnquiryList';

interface EnquiryListMobileProps {
  data: Enquiry[];
  total?: number;
  loading: boolean;
  currentPage?: number;
  setCurrentPage?: (page: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  columnFilters: Record<string, string>;
  setColumnFilters: (filters: Record<string, string>) => void;
  onOpenCreateModal: () => void;
  organisations: any[];
  variants: any[];
  customerId: string;
  setCustomerId: (id: string) => void;
  enquiryNumber: string;
  setEnquiryNumber: (num: string) => void;
  remarks: string;
  setRemarks: (rem: string) => void;
  lines: any[];
  handleAddLine: (e: React.MouseEvent) => void;
  handleRemoveLine: (idx: number) => void;
  selectedVariantId: string;
  setSelectedVariantId: (id: string) => void;
  newQuantity: number;
  setNewQuantity: (qty: number) => void;
  newUom: string;
  setNewUom: (uom: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  showModal: boolean;
  setShowModal: (show: boolean) => void;
}

const STATUS_TABS: DataListFilterOption[] = [
  { label: 'All', value: '' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Submitted', value: 'SUBMITTED' },
  { label: 'Converted', value: 'CONVERTED' },
  { label: 'Closed', value: 'CLOSED' },
];

export const EnquiryListMobile: React.FC<EnquiryListMobileProps> = ({
  data,
  total = 0,
  loading,
  currentPage = 1,
  setCurrentPage,
  searchVal,
  setSearchVal,
  columnFilters,
  setColumnFilters,
  onOpenCreateModal,
  organisations,
}) => {
  const navigate = useNavigate();

  const getStatusBadgeStyle = (statusVal: string) => {
    switch (statusVal) {
      case 'DRAFT':
        return { bg: '#eff6ff', color: '#1d4ed8' };
      case 'SUBMITTED':
        return { bg: '#faf5ff', color: '#7e22ce' };
      case 'CONVERTED':
        return { bg: '#ecfdf5', color: '#047857' };
      case 'CLOSED':
        return { bg: '#f1f5f9', color: '#475569' };
      default:
        return { bg: '#f1f5f9', color: '#475569' };
    }
  };

  const getCardProps = (item: Enquiry): DataListCardProps => {
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const badge = getStatusBadgeStyle(item.status);

    return {
      title: item.enquiry_number,
      badge: {
        label: item.status,
        bg: badge.bg,
        color: badge.color,
      },
      subtitle: (
        <span>
          <strong>Customer:</strong> {org ? org.name : (item.customer_id || '-')}
        </span>
      ),
      footerLeft: item.enquiry_date ? new Date(item.enquiry_date).toLocaleDateString('en-GB') : '-',
      actions: [
        {
          label: 'Edit',
          icon: <Edit size={12} />,
          onClick: (e) => {
            e.stopPropagation();
            navigate(`/sales-enquiries/${item.id}/edit${window.location.search}`);
          },
        },
      ],
    };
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

  const getDetailConfig = (item: Enquiry): DataListDetailConfig => {
    const org = organisations.find((o) => String(o.id) === String(item.customer_id));
    const badge = getStatusBadgeStyle(item.status);

    const sections: DataListDetailConfig['sections'] = [
      {
        title: 'Enquiry Details',
        properties: [
          { label: 'Enquiry Number', value: item.enquiry_number },
          { label: 'Enquiry Date', value: item.enquiry_date ? new Date(item.enquiry_date).toLocaleDateString('en-GB') : '-' },
          { label: 'Status', value: item.status },
        ],
      },
      {
        title: 'Customer Details',
        properties: [
          { label: 'Customer Name', value: org ? org.name : (item.customer_id || '-'), fullWidth: true },
        ],
      },
    ];

    const customerAddr = parseAddressString(org?.address || org?.billing_address || (org?.addresses && org.addresses[0]) || (item as any).address);
    sections.push({
      title: 'Customer Address',
      properties: [{ label: 'Address', value: customerAddr || 'No address recorded on file', fullWidth: true }],
    });

    if (item.remarks) {
      sections.push({
        title: 'Remarks / Notes',
        properties: [{ label: 'Remarks', value: item.remarks, fullWidth: true }],
      });
    }

    return {
      title: item.enquiry_number,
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
          {item.status}
        </span>
      ),
      sections,
      lineItems: (item as any).lines && (item as any).lines.length > 0 ? {
        title: 'Enquired Products',
        items: (item as any).lines.map((li: any) => ({
          title: li.variant_name || `Item #${li.id}`,
          quantity: li.quantity,
          subtitle: li.uom ? `UOM: ${li.uom}` : undefined,
        })),
      } : undefined,
      actions: [
        {
          label: 'Edit Enquiry',
          icon: <Edit size={14} />,
          variant: 'primary',
          onClick: () => navigate(`/sales-enquiries/${item.id}/edit${window.location.search}`),
        },
      ],
    };
  };

  return (
    <div style={{ padding: '0.75rem', minHeight: '100vh', boxSizing: 'border-box' }}>
      <DataListMobile<Enquiry>
        createButtonLabel="+ Create Enquiry"
        onCreate={onOpenCreateModal}
        items={data}
        loading={loading}
        searchPlaceholder="Search by enquiry number..."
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
        keyExtractor={(item) => String(item.id)}
        cardProps={getCardProps}
        detailConfig={getDetailConfig}
        emptyState={{
          title: 'No enquiries found',
          description: searchVal || columnFilters.status ? 'Try changing your search keywords or filter.' : 'Create a new enquiry to get started.',
          actionLabel: '+ Create Enquiry',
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
