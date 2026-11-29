export interface QuotationStatusStyle {
  bg: string;
  color: string;
  border: string;
}

export const QUOTATION_STATUSES = {
  NEW: 'NEW',
  PARTIALLY_PROCESSED: 'PARTIALLY_PROCESSED',
  PROCESSED: 'PROCESSED',
  DRAFT: 'DRAFT',
  SENT: 'SENT',
  REVISED: 'REVISED',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
} as const;

export const formatQuotationStatus = (status: string): string => {
  switch (status?.toUpperCase()) {
    case 'NEW':
      return 'New';
    case 'PARTIALLY_PROCESSED':
      return 'Partially Processed';
    case 'PROCESSED':
      return 'Processed';
    case 'DRAFT':
      return 'Draft';
    case 'SENT':
      return 'Sent';
    case 'REVISED':
      return 'Revised';
    case 'ACCEPTED':
      return 'Accepted';
    case 'DECLINED':
      return 'Declined';
    case 'EXPIRED':
      return 'Expired';
    case 'CANCELLED':
      return 'Cancelled';
    default:
      return status || '-';
  }
};

export const getQuotationStatusBadgeStyle = (status: string): QuotationStatusStyle => {
  switch (status?.toUpperCase()) {
    case 'NEW':
      return { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' }; // Blue
    case 'PARTIALLY_PROCESSED':
      return { bg: '#fffbeb', color: '#b45309', border: '#fde68a' }; // Amber
    case 'PROCESSED':
      return { bg: '#ecfdf5', color: '#047857', border: '#a7f3d0' }; // Emerald Green
    case 'DRAFT':
      return { bg: '#f1f5f9', color: '#475569', border: '#cbd5e1' }; // Slate Gray
    case 'SENT':
      return { bg: '#faf5ff', color: '#7e22ce', border: '#e9d5ff' }; // Purple
    case 'REVISED':
      return { bg: '#fef3c7', color: '#92400e', border: '#fde68a' }; // Warm Amber
    case 'ACCEPTED':
      return { bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' }; // Forest Green
    case 'DECLINED':
      return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' }; // Red
    case 'EXPIRED':
      return { bg: '#f3f4f6', color: '#6b7280', border: '#e5e7eb' }; // Neutral Gray
    case 'CANCELLED':
      return { bg: '#fef2f2', color: '#b91c1c', border: '#fecaca' }; // Rose Red
    default:
      return { bg: '#f8fafc', color: '#64748b', border: '#e2e8f0' };
  }
};

export const QUOTATION_STATUS_TABS = [
  { label: 'All Quotations', value: '', color: '#475569', bg: '#f8fafc', border: '#cbd5e1' },
  { label: 'New', value: 'NEW', color: '#1d4ed8', bg: '#eff6ff', border: '#bfdbfe' },
  { label: 'Partially Processed', value: 'PARTIALLY_PROCESSED', color: '#b45309', bg: '#fffbeb', border: '#fde68a' },
  { label: 'Processed', value: 'PROCESSED', color: '#047857', bg: '#ecfdf5', border: '#a7f3d0' },
  { label: 'Draft', value: 'DRAFT', color: '#475569', bg: '#f1f5f9', border: '#cbd5e1' },
  { label: 'Sent', value: 'SENT', color: '#7e22ce', bg: '#faf5ff', border: '#e9d5ff' },
  { label: 'Revised', value: 'REVISED', color: '#92400e', bg: '#fef3c7', border: '#fde68a' },
  { label: 'Accepted', value: 'ACCEPTED', color: '#15803d', bg: '#f0fdf4', border: '#bbf7d0' },
  { label: 'Declined', value: 'DECLINED', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
  { label: 'Cancelled', value: 'CANCELLED', color: '#b91c1c', bg: '#fef2f2', border: '#fecaca' },
];

export const QUOTATION_FILTER_OPTIONS = [
  { label: 'All Statuses', value: '' },
  { label: 'New', value: 'NEW' },
  { label: 'Partially Processed', value: 'PARTIALLY_PROCESSED' },
  { label: 'Processed', value: 'PROCESSED' },
  { label: 'Draft', value: 'DRAFT' },
  { label: 'Sent', value: 'SENT' },
  { label: 'Revised', value: 'REVISED' },
  { label: 'Accepted', value: 'ACCEPTED' },
  { label: 'Declined', value: 'DECLINED' },
  { label: 'Expired', value: 'EXPIRED' },
  { label: 'Cancelled', value: 'CANCELLED' },
];

export const isQuotationConvertible = (status: string): boolean => {
  const s = status?.toUpperCase();
  return s === 'NEW' || s === 'PARTIALLY_PROCESSED' || s === 'SENT' || s === 'ACCEPTED' || s === 'DRAFT';
};
