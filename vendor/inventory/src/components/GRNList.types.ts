import type { SelectOption } from '@geeksman/core-ui';
import type { NullableTime } from './GRNListTypes';
export const GRN_STATUS_DRAFT = 'draft' as const;
export const GRN_STATUS_PENDING_APPROVAL = 'pending_approval' as const;
export const GRN_STATUS_COMPLETED = 'completed' as const;
export const GRN_STATUS_CANCELLED = 'cancelled' as const;
export const QC_TYPE_PASS = 'pass' as const;
export const QC_TYPE_FAIL = 'fail' as const;
export const SOURCE_ENTITY_TYPE_PURCHASE_ORDER = 'purchase_order' as const;
export const SOURCE_ENTITY_TYPE_TRANSFER_NOTE = 'transfer_note' as const;
export const BATCH_ENTITY_TYPE_VARIANT = 'variant' as const;

export type GRNStatus = typeof GRN_STATUS_DRAFT | typeof GRN_STATUS_PENDING_APPROVAL | typeof GRN_STATUS_COMPLETED | typeof GRN_STATUS_CANCELLED;
export type QCType = typeof QC_TYPE_PASS | typeof QC_TYPE_FAIL;
export type SourceEntityType = typeof SOURCE_ENTITY_TYPE_PURCHASE_ORDER | typeof SOURCE_ENTITY_TYPE_TRANSFER_NOTE | (string & {});
export type SourceMode = 'document' | 'supplier';
export type WizardStep = 1 | 2;
export type SidebarMode = 'create' | 'detail';
export type NullableString = string | { String: string; Valid: boolean } | null;
export type NullableInt = number | { Int64: number; Valid: boolean } | null;


export const formatNullableInt = (val: NullableInt): number | null => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return null;
    return Number(val.Int64);
  }
  return Number(val);
};

export const buildVariantDisplayName = (variant: CatalogueVariant | undefined, fallbackId: string): string => {
  if (!variant) return fallbackId;
  const sku = variant.sku_code || '';
  const name = variant.name || '';
  if (sku && name) return `${sku} — ${name}`;
  return sku || name || fallbackId;
};

export interface SourceDocument {
  entity_id: string;
  entity_type: SourceEntityType;
  display_entity_id: string;
}

export interface GRNItem {
  id: number;
  grn_id: number;
  variant_id: string;
  sku_code: NullableString;
  batch_id: NullableInt;
  quantity: number;
  qc_location_id: string;
  target_location_id: string;
  qc_type: QCType;
  barcode?: NullableString;
  image_paths?: string[];
  comments: NullableString;
  metadata?: {
    packaging?: { name: string; size: number };
    pack_qty?: number;
  };
}

export interface GRN {
  id: number;
  grn_number: string;
  source_document: SourceDocument | null;
  supplier_id: NullableInt;
  supplier_name: NullableString;
  status: GRNStatus;
  pass_quantity: number;
  fail_quantity: number;
  created_at?: NullableTime;
  created_by?: NullableString;
  items?: GRNItem[];
}

export interface CatalogueVariant {
  id: number | string;
  name?: string;
  sku_code?: string;
}

export interface BatchOption {
  id: number;
  name: string;
  entity_display_name?: NullableString;
}

export interface HeaderFormData {
  grn_number: string;
  source_mode: SourceMode;
  source_document: {
    entity_type: SourceEntityType;
    entity_id: string;
    display_entity_id: string;
  };
  supplier_name: string;
  supplier_id?: string;
}

export interface ItemFormData {
  variant_id: string;
  sku_code: string;
  batch_id: string;
  batch_code: string;
  manufacturing_date: string;
  expiry_date: string;
  quantity: number;
  qc_location_id: string;
  target_location_id: string;
  quarantine_location_id: string;
  qc_type: QCType;
  comments: string;
  barcode: string;
  packaging_key: string;
  serial_numbers: string[];
}

export interface VariantPacking {
  name: string;
  size: number;
  is_default?: boolean;
  remarks?: string;
}

export interface VariantDetailResponse {
  id: number | string;
  product_id?: number | string;
  packings?: VariantPacking[];
}

export interface ProductDetailResponse {
  id: number | string;
  packings?: VariantPacking[];
}

export const UNIT_PACKING_KEY = 'unit';

export const defaultHeaderForm = (): HeaderFormData => ({
  grn_number: '',
  source_mode: 'document',
  source_document: {
    entity_type: SOURCE_ENTITY_TYPE_PURCHASE_ORDER,
    entity_id: '',
    display_entity_id: ''
  },
  supplier_name: '',
  supplier_id: ''
});

export const defaultItemForm = (
  variants: CatalogueVariant[],
  locations: SelectOption[]
): ItemFormData => {
  return {
    variant_id: '',
    sku_code: '',
    batch_id: '',
    batch_code: '',
    manufacturing_date: '',
    expiry_date: '',
    quantity: 1,
    qc_location_id: String(locations[0]?.value || ''),
    target_location_id: String(locations[0]?.value || ''),
    quarantine_location_id: String(locations[0]?.value || ''),
    qc_type: QC_TYPE_PASS,
    comments: '',
    barcode: '',
    packaging_key: UNIT_PACKING_KEY,
    serial_numbers: [],
  };
};

