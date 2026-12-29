import React from 'react';
import { LedgerBatchRow, BatchDetailPayload, CatalogueVariantOption } from '../hooks/useBatchesList';

export const EXPIRY_STATUS_OPTIONS = [
  { value: '', label: 'All Expiry Status' },
  { value: 'expiring_soon', label: 'Expiring Soon (≤ 30d)' },
  { value: 'expired', label: 'Expired' },
  { value: 'safe', label: 'Safe (> 30d)' },
  { value: 'no_expiry', label: 'No Expiry' },
];

export interface ExpiryBadgeStyle {
  label: string;
  className: string;
}

export function getExpiryBadge(expiryDate?: string): ExpiryBadgeStyle {
  if (!expiryDate) return { label: 'No Expiry', className: 'batch-badge batch-badge--muted' };
  const date = new Date(expiryDate);
  if (Number.isNaN(date.getTime())) return { label: 'No Expiry', className: 'batch-badge batch-badge--muted' };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  const diffDays = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `Expired (${expiryDate})`, className: 'batch-badge batch-badge--danger' };
  if (diffDays <= 30) return { label: `${expiryDate} (${diffDays}d)`, className: 'batch-badge batch-badge--warn' };
  return { label: expiryDate, className: 'batch-badge batch-badge--safe' };
}

export interface BatchesListViewProps {
  data: LedgerBatchRow[];
  total: number;
  loading: boolean;
  searchVal: string;
  setSearchVal: (val: string) => void;
  expiryFilter: string;
  setExpiryFilter: (val: string) => void;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  fetchData: () => void;
  onExportAll?: () => Promise<LedgerBatchRow[]>;
  selectedBatch: LedgerBatchRow | null;
  batchDetail: BatchDetailPayload | null;
  detailLoading: boolean;
  openBatchDetail: (row: LedgerBatchRow) => void;
  closeBatchDetail: () => void;
  handleOpenCreate: () => void;
  showModal: boolean;
  setShowModal: (val: boolean) => void;
  formData: {
    name: string;
    entity_id: string;
    entity_display_name: string;
    manufacturing_date: string;
    expiry_date: string;
  };
  setFormData: React.Dispatch<
    React.SetStateAction<{
      name: string;
      entity_id: string;
      entity_display_name: string;
      manufacturing_date: string;
      expiry_date: string;
    }>
  >;
  variantsList: CatalogueVariantOption[];
  handleVariantSelect: (val: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
}
