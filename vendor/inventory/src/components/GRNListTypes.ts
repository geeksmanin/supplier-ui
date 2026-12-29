import { SelectOption } from '@geeksman/core-ui';

export const GRN_STATUS_DRAFT = 'draft' as const;
export const GRN_STATUS_PENDING_APPROVAL = 'pending_approval' as const;
export const GRN_STATUS_COMPLETED = 'completed' as const;
export const GRN_STATUS_CANCELLED = 'cancelled' as const;
export const QC_TYPE_PASS = 'pass' as const;
export const QC_TYPE_FAIL = 'fail' as const;
export const SOURCE_ENTITY_TYPE_PURCHASE_ORDER = 'purchase_order' as const;
export const SOURCE_ENTITY_TYPE_TRANSFER_NOTE = 'transfer_note' as const;

export type GRNStatus = typeof GRN_STATUS_DRAFT | typeof GRN_STATUS_PENDING_APPROVAL | typeof GRN_STATUS_COMPLETED | typeof GRN_STATUS_CANCELLED;
export type QCType = typeof QC_TYPE_PASS | typeof QC_TYPE_FAIL;
export type SourceEntityType = typeof SOURCE_ENTITY_TYPE_PURCHASE_ORDER | typeof SOURCE_ENTITY_TYPE_TRANSFER_NOTE | (string & {});
export type SourceMode = 'document' | 'supplier';
export type WizardStep = 1 | 2;
export type SidebarMode = 'create' | 'detail';
export type NullableString = string | { String: string; Valid: boolean } | null;
export type NullableTime = string | { Time: string; Valid: boolean } | null;
export type NullableInt = number | { Int64: number; Valid: boolean } | null;

export interface SourceDocument {
  entity_id: string;
  entity_type: SourceEntityType;
  display_entity_id: string;
}

export interface GRNItemMetadata {
  packaging?: { name: string; size: number };
  pack_qty?: number;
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
  quarantine_location_id?: NullableString;
  qc_type: QCType;
  barcode?: NullableString;
  serial_numbers?: string[];
  image_paths?: string[];
  comments: NullableString;
  metadata?: GRNItemMetadata;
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

export interface VariantPacking {
  name: string;
  size: number;
  is_default?: boolean;
  remarks?: string;
}

export const UNIT_PACKING_KEY = 'unit';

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
  // serial_numbers: list of serial/barcode numbers entered per item for serial-tracked variants.
  // Each entry is scanned or typed individually; count must match quantity for tracked items.
  serial_numbers: string[];
}

export const buildGRNItemPackagingMetadata = (
  selectedPacking: VariantPacking | null | undefined,
  packQty: number
): GRNItemMetadata => {
  const packingName = selectedPacking?.name || 'Unit';
  const packingSize = Number(selectedPacking?.size || 1) > 0 ? Number(selectedPacking?.size || 1) : 1;
  return {
    packaging: { name: packingName, size: packingSize },
    pack_qty: packQty,
  };
};

export const packagingKeyFromMetadata = (metadata?: GRNItemMetadata): string | null => {
  const pkg = metadata?.packaging;
  if (!pkg?.name && !pkg?.size) return null;
  const name = pkg?.name || 'Unit';
  const size = Number(pkg?.size || 1) > 0 ? Number(pkg?.size || 1) : 1;
  return `${name}::${size}`;
};

export interface GRNItemPackagingDisplay {
  packQty: number;
  packagingName: string;
  packagingSize: number;
  baseUnits: number;
}

export const resolveGRNItemPackagingDisplay = (
  item: Pick<GRNItem, 'quantity' | 'metadata'>
): GRNItemPackagingDisplay => {
  const meta = item.metadata;
  const packaging = meta?.packaging;
  const packagingName = packaging?.name || 'Unit';
  const packagingSize = Number(packaging?.size || 1) > 0 ? Number(packaging?.size || 1) : 1;
  const baseUnits = Number(item.quantity || 0);

  if (meta?.pack_qty != null) {
    return {
      packQty: Number(meta.pack_qty),
      packagingName,
      packagingSize,
      baseUnits,
    };
  }

  if (packagingName !== 'Unit' || packagingSize !== 1) {
    const inferredPackQty = packagingSize > 0 ? baseUnits / packagingSize : baseUnits;
    return {
      packQty: Number.isInteger(inferredPackQty) ? inferredPackQty : baseUnits,
      packagingName,
      packagingSize,
      baseUnits,
    };
  }

  return {
    packQty: baseUnits,
    packagingName,
    packagingSize,
    baseUnits,
  };
};

export const formatNullableString = (val: NullableString): string => {
  if (!val) return '';
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return '';
    return val.String;
  }
  return val;
};

export const formatNullableTime = (val: NullableTime): string => {
  if (!val) return '';
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return '';
    return val.Time;
  }
  return val;
};

export const formatNullableInt = (val: NullableInt): number | null => {
  if (val === null || val === undefined) return null;
  if (typeof val === 'object' && 'Valid' in val) {
    if (!val.Valid) return null;
    return val.Int64;
  }
  return val;
};

export const formatNullableStringLocal = formatNullableString;

export interface GRNListMobileProps {
  data: GRN[];
  total: number;
  loading: boolean;
  currentPage: number;
  setCurrentPage: (val: number) => void;
  pageSize: number;
  setPageSize: (val: number) => void;
  searchVal: string;
  setSearchVal: (val: string) => void;
  completingId: number | null;
  fetchData: () => void;
  openCreateFlow: () => void;
  openGrnDetail: (grn: GRN) => void;
  handleCompleteGRN: (id: number) => void;
  showSidebar: boolean;
  closeSidebar: () => void;
  sidebarMode: SidebarMode;
  wizardStep: WizardStep;
  activeGrn: GRN | null;
  saving: boolean;
  addingItem: boolean;
  headerForm: HeaderFormData;
  setHeaderForm: React.Dispatch<React.SetStateAction<HeaderFormData>>;
  itemForm: ItemFormData;
  setItemForm: React.Dispatch<React.SetStateAction<ItemFormData>>;
  handleCreateHeader: (e: React.FormEvent) => void;
  handleAddItem: (e: React.FormEvent) => void;
  locations: any[];
  variantsList: CatalogueVariant[];
  variantBatches: BatchOption[];
  itemPackings: VariantPacking[];
  selectedPackingKey: string;
  updateSelectedPacking: (key: string) => void;
  computedFinalQuantity: number;
  quantityLabelSuffix: string;
  fetchBatchesForVariant: (vId: string) => void;
  handleVariantChange: (vId: string) => void;
  handleCreateBatchOnTheFly: (searchTerm: string) => Promise<void>;
  suppliers: any[];
  purchaseOrders?: any[];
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
  creatingSupplier: boolean;
  handleCreateSupplier: (e: React.MouseEvent) => void;
  resolveLocLabel: (locId: string) => string;
  resolveBatchName: (varId: string, bId: NullableInt) => string;
  resolveVariantName: (vId: string) => string;
  isDesktop: boolean;
  fetchVariants: (search?: string) => Promise<any[]>;
  handleRemoveItem?: (itemId: number) => Promise<void>;
  handleSubmitGRN: (id: number) => void;
  supplierSelectConfig?: any;
  suppliersMap?: any;
  attachmentUrls: string[];
  handleAttachmentChange: (urls: string[]) => void | Promise<void>;
  syncingAttachments: boolean;
}

