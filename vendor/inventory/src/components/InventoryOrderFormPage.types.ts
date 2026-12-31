import React from 'react';
import { SelectOption } from '@geeksman/core-ui';
import { VariantPacking } from './GRNListTypes';

export interface CatalogueVariant {
  id: number | string;
  name?: string;
  sku_code?: string;
}

export interface BatchOption {
  id: number;
  name: string;
}

export interface LineItemForm {
  key: string;
  variant_id: string;
  sku_code: string;
  variant_name: string;
  batch_id: string;
  batch_name: string;
  location_id: string;
  location_name: string;
  qc_type: 'pass' | 'fail';
  quantity: number;
  packaging_name?: string;
  pack_count?: number;
}

export interface InventoryOrderFormViewProps {
  orderReference: string;
  setOrderReference: (val: string) => void;
  openScanner: () => void;
  openItemScanner: () => void;
  lineItems: LineItemForm[];
  removeLineItem: (idx: number) => void;
  selectedVariantOptions: SelectOption[];
  variantSelectAsync: {
    url: string;
    searchParam: string;
    params: Record<string, string | number>;
    debounceMs: number;
    minSearchLength: number;
    transform: (resBody: unknown) => SelectOption[];
  };
  resolveAndSelectVariant: (variantId: string) => void | Promise<void>;
  formVariantId: string;
  formBatchId: string;
  setFormBatchId: (val: string) => void;
  batchesByVariant: Record<string, BatchOption[]>;
  formLocationId: string;
  setFormLocationId: (val: string) => void;
  locationOptions: SelectOption[];
  formQuantity: number;
  setFormQuantity: (val: number) => void;
  itemPackings: VariantPacking[];
  formPackagingKey: string;
  setFormPackagingKey: (val: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  handleAddLineItem: () => void;
  saving: boolean;
  handleCancelClick: () => void;
  handleSubmit: (e: React.FormEvent) => void;
  availableStock: number;
  matrixCounts: Record<string, number>;
  updateMatrixCount: (key: string, count: number) => void;
  updateSelectedPacking: (key: string) => void;
  selectedMultiplier: { key: string; name: string; size: number };
  availableMultipliers: { key: string; name: string; size: number }[];
  clearVariantSelection: () => void;
}
