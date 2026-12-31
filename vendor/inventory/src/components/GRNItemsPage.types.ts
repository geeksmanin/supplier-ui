import React from 'react';
import type { SelectOption } from '@geeksman/core-ui';
import type {
  GRN,
  GRNItem,
  ItemFormData,
  CatalogueVariant,
  BatchOption,
  VariantPacking,
  HeaderFormData
} from './GRNListTypes';

export type QCType = 'pass' | 'fail';

export interface GRNItemsPageDesktopProps {
  grn: GRN;
  isDraft: boolean;
  isPendingApproval: boolean;
  isCompleted: boolean;
  isCancelled: boolean;
  isLocked: boolean;
  itemForm: ItemFormData;
  updateItemForm: (patch: Partial<ItemFormData>) => void;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  variantSearch: string;
  setVariantSearch: (v: string) => void;
  showSuggestions: boolean;
  setShowSuggestions: (v: boolean) => void;
  searchingVariants: boolean;
  handleSearchInput: (val: string) => void;
  openVariantSuggestions: () => void;
  matchesVariantSearch: (v: CatalogueVariant, search: string) => boolean;
  selectVariant: (v: CatalogueVariant) => void;
  handleVariantChange: (variantId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => void;
  handleAddItem: (e?: React.FormEvent) => void;
  handleRemoveItem: (itemId: number) => void;
  handleComplete: () => void;
  handleSubmitApproval: () => void;
  handleApprove: () => void;
  handleCancel: () => void;
  handleCancelClick: () => void;
  addingItem: boolean;
  completing: boolean;
  matrixCounts?: Record<string, number>;
  currentMultipliers?: { key: string; name: string; size: number }[];
  visibleMultipliers?: { key: string; name: string; size: number }[];
  updateMatrixCount?: (key: string, count: number) => void;
  computedTotalUnits?: number;
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: GRNItem['batch_id']) => string;
  resolveVariantName: (variantId: string) => string;
  resolveSourceLabel: (g: GRN) => string;
  QC_TYPE_PASS: string;
  QC_TYPE_FAIL: string;
  GRN_STATUS_COMPLETED: string;
  handleSaveNewGRN: () => void;
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  suppliers: any[];
  showNewSupplierForm: boolean;
  setShowNewSupplierForm: (val: boolean) => void;
  newSupplierName: string;
  setNewSupplierName: (val: string) => void;
  newSupplierCode: string;
  setNewSupplierCode: (val: string) => void;
  newSupplierPhone: string;
  setNewSupplierPhone: (val: string) => void;
  newSupplierEmail: string;
  setNewSupplierEmail: (val: string) => void;
  handleCreateSupplier: (e: React.MouseEvent) => void;
  creatingSupplier: boolean;
  saving: boolean;
  supplierLookupConfig?: any;
  extraSuppliersMap?: any;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void;
  syncingAttachments: boolean;
  grnMediaFolder: string;
  quarantineLocations?: SelectOption[];
  pendingPOLines?: any[];
  loadingPOLines?: boolean;
  handleImportPOLine?: (line: any) => void;
  handleImportAllPOLines?: () => void;
}

export interface GRNItemsPageMobileProps {
  grn: GRN;
  isDraft: boolean;
  isPendingApproval: boolean;
  isCompleted: boolean;
  isCancelled: boolean;
  isLocked: boolean;
  itemForm: ItemFormData;
  updateItemForm: (patch: Partial<ItemFormData>) => void;
  locations: SelectOption[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  variantSearch: string;
  setVariantSearch: (v: string) => void;
  showSuggestions: boolean;
  setShowSuggestions: (v: boolean) => void;
  searchingVariants: boolean;
  handleSearchInput: (val: string) => void;
  openVariantSuggestions: () => void;
  matchesVariantSearch: (v: CatalogueVariant, search: string) => boolean;
  selectVariant: (v: CatalogueVariant) => void;
  handleVariantChange: (variantId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => void;
  handleAddItem: (e?: React.FormEvent) => void;
  handleRemoveItem: (itemId: number) => void;
  handleComplete: () => void;
  handleSubmitApproval: () => void;
  handleApprove: () => void;
  handleCancel: () => void;
  handleCancelClick: () => void;
  addingItem: boolean;
  completing: boolean;
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  matrixCounts?: Record<string, number>;
  visibleMultipliers?: { key: string; name: string; size: number }[];
  updateMatrixCount?: (key: string, count: number) => void;
  computedTotalUnits?: number;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  resolveLocLabel: (val: string) => string;
  resolveBatchName: (variantId: string, batchId: GRNItem['batch_id']) => string;
  resolveVariantName: (variantId: string) => string;
  resolveSourceLabel: (g: GRN) => string;
  QC_TYPE_PASS: string;
  QC_TYPE_FAIL: string;
  GRN_STATUS_COMPLETED: string;
  justSubmitted?: boolean;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void;
  syncingAttachments: boolean;
  grnMediaFolder: string;
  quarantineLocations?: SelectOption[];
  pendingPOLines?: any[];
  loadingPOLines?: boolean;
  handleImportPOLine?: (line: any) => void;
  handleImportAllPOLines?: () => void;
}
