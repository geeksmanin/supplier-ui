import React from 'react';

export type VoucherBatchMode = 'select' | 'create' | 'none';
export type VoucherSerialMode = 'select' | 'create' | 'none';

export interface VoucherTrackingPolicy {
  batchMode: VoucherBatchMode;
  serialMode: VoucherSerialMode;
}

export type VoucherPricingMode = 
  | 'auto_from_party' 
  | 'auto_from_catalog' 
  | 'last_purchase_price' 
  | 'manual';

export interface VoucherPackagingOption {
  name: string;
  size: number;
  is_default?: boolean;
}

export interface VoucherPartyOption {
  value: string;
  label: string;
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  contact_person?: string;
  state?: string;
  state_code?: string;
  billing_address?: any;
  shipping_address?: any;
  meta?: any;
}

export interface VoucherPartyConfig {
  label?: string;
  placeholder?: string;
  searchEndpoint?: string;
  searchParams?: Record<string, any>;
  options?: VoucherPartyOption[];
  onSearch?: (searchTerm: string) => Promise<VoucherPartyOption[]>;
  renderPartySelect?: (props: {
    selectedParty?: VoucherPartyOption | null;
    onPartySelect?: (party: VoucherPartyOption | null) => void;
  }) => React.ReactNode;
  defaultParty?: {
    id: string;
    name: string;
    gstin?: string;
    state?: string;
    state_code?: string;
  };
  allowQuickCreate?: boolean;
  onQuickCreate?: () => void;
}

export interface VoucherCatalogConfig {
  searchEndpoint?: string;
  productEndpoint?: string;
  searchParams?: Record<string, any>;
  showStock?: boolean;
  validateStock?: boolean;
  showStockDrilldown?: boolean;
  warehouseId?: string;
  placeholder?: string;
  renderVariantMatrix?: (props: {
    isOpen: boolean;
    product: any;
    onClose: () => void;
    onAddVariants: (items: VoucherLineItem[]) => void;
  }) => React.ReactNode;
  renderCreateVariant?: (props: {
    isOpen: boolean;
    product: any;
    onClose: () => void;
    onVariantCreated: (variant: any) => void;
  }) => React.ReactNode;
  onSelectProductWithVariants?: (product: any) => void;
  resolveTaxRate?: (product: any) => Promise<number | null | undefined> | number | null | undefined;
  allowProductCreation?: boolean;
  onNavigateToCreateProduct?: (searchQuery: string) => void;
  resolveProductById?: (id: string) => Promise<any>;
  productsFirst?: boolean;
  hideZeroStock?: boolean;
  batchLookupEndpoint?: string;
  autoAddOnScan?: boolean;
  onCheckDuplicateBarcode?: (code: string, excludeVariantId?: string) => Promise<{ exists: boolean; conflictOwnerId?: string }>;
  onFetchVariantPricing?: (variantId: string) => Promise<any>;
}

export interface VoucherPricingConfig {
  mode: VoucherPricingMode;
  allowRateOverride?: boolean;
  taxInclusive?: boolean;
  autoFocusRateOnTab?: boolean;
}

export interface VoucherLineItem {
  id?: string | number;
  variant_id: string;
  product_id?: string;
  sku_code: string;
  hsn_code?: string;
  product_name: string;
  image_url?: string;
  quantity: number;
  free_qty?: number;
  packaging_name: string;
  packaging_size: number;
  packagings?: VoucherPackagingOption[];
  batch_code?: string;
  expiry_date?: string;
  location_id?: string;
  serial_numbers?: string[];
  is_batch_tracking_enabled?: boolean;
  is_serial_tracking_enabled?: boolean;
  is_expiry_enabled?: boolean;
  mrp?: number;
  sales_price?: number;
  sale_discount?: number;
  barcode?: string;
  last_edited_field?: 'sale_price' | 'sale_discount';
  allow_sale_price_above_mrp?: boolean;
  unit_price: number;
  tax_percent: number;
  tax_amount: number;
  discount_type?: 'FIXED' | 'PERCENTAGE';
  discount_value?: number;
  discount_percent: number;
  discount_amount: number;
  line_total: number;
  tax_inclusive?: boolean;
  remarks?: string;
  sales_person_id?: string;
  metadata?: Record<string, any>;
}

export interface VoucherSummary {
  subtotal: number;
  discount_total: number;
  itemDiscountsTotal?: number;
  documentDiscountTotal?: number;
  shipping_charges: number;
  other_charges?: number;
  tax_breakup: {
    cgst: number;
    sgst: number;
    igst: number;
  };
  tax_total: number;
  round_off: number;
  grand_total: number;
  isInterState?: boolean;
}

export interface FastVoucherEntryLayoutProps {
  layoutMode?: 'full' | 'card';
  voucherType: string;
  documentTitle: string;
  hideDocumentTitle?: boolean;
  partyLayout?: 'side-by-side' | 'header';
  voucherNumber?: string;
  onVoucherNumberChange?: (number: string) => void;
  voucherNumberLabel?: string;
  voucherNumberPlaceholder?: string;
  showExpectedInvoiceAmount?: boolean;
  expectedInvoiceAmount?: string;
  onExpectedInvoiceAmountChange?: (amount: string) => void;
  seriesList?: any[];
  selectedSeriesCode?: string;
  onSeriesChange?: (series: any) => void;
  onOpenSeriesPicker?: () => void;
  voucherDate: string;
  onVoucherDateChange?: (date: string) => void;
  dueDate?: string;
  onDueDateChange?: (date: string) => void;
  entryDate?: string;
  onEntryDateChange?: (date: string) => void;
  autoConfirm?: boolean;
  onAutoConfirmChange?: (val: boolean) => void;
  autoConfirmLabel?: string;
  notes?: string;
  onNotesChange?: (notes: string) => void;
  status?: string;

  // Company / Statutory Context
  companyGstin?: string;
  companyStateCode?: string;

  // Configurations
  partyRole?: 'supplier' | 'customer' | 'both';
  partyConfig?: VoucherPartyConfig;
  catalogConfig?: VoucherCatalogConfig;
  batchMode?: VoucherBatchMode;
  serialMode?: VoucherSerialMode;
  trackingPolicyMap?: Record<string, VoucherTrackingPolicy>;
  pricingConfig?: VoucherPricingConfig;

  // Selected State
  selectedParty?: VoucherPartyOption | null;
  onPartySelect?: (party: VoucherPartyOption | null) => void;
  renderPartySelect?: (props: {
    selectedParty?: VoucherPartyOption | null;
    onPartySelect?: (party: VoucherPartyOption | null) => void;
  }) => React.ReactNode;

  items: VoucherLineItem[];
  onAddItem: (item: VoucherLineItem) => void;
  onUpdateItem: (index: number, item: VoucherLineItem) => void;
  onRemoveItem: (index: number) => void;

  // Summary & Totals
  summary?: VoucherSummary;
  onSummaryChange?: (summary: VoucherSummary) => void;
  onUpdateSummaryField?: (field: 'shipping_charges' | 'discount_total', value: number) => void;
  documentDiscountAmount?: number;
  documentDiscountPercent?: number;
  onDocumentDiscountChange?: (amount: number, percent: number) => void;
  shippingCharges?: number;
  onShippingChargesChange?: (charges: number) => void;
  otherCharges?: number;
  onOtherChargesChange?: (charges: number) => void;
  isRoundOffEnabled?: boolean;
  onRoundOffToggle?: (enabled: boolean) => void;

  // Actions
  onSave: () => void | Promise<void>;
  onCancel?: () => void;
  isSaving?: boolean;
  saveButtonLabel?: string;
  onAddItems?: (items: VoucherLineItem[]) => void;
  headerExtraActions?: React.ReactNode;
  renderSalesPersonSelect?: () => React.ReactNode;
  renderLineSalesPersonSelect?: (item: VoucherLineItem, index: number) => React.ReactNode;

  // Bill Parking (F6 / F7)
  enableBillParking?: boolean;
  onParkBill?: () => void;
  onRecallBill?: (bill: any) => void;
  onClearForm?: () => void;
  onDiscard?: () => void;
  parkedBillsCount?: number;

  // Draft Auto-Save & Banner (IndexedDB)
  draftKey?: string;
  isEdit?: boolean;
  isDirty?: boolean;
  /** Enable sequential Enter-key focus flow: Entry Date -> Supplier -> Bill No. -> Inv Date -> Item Search (F4) */
  enableSequentialKeyboardFlow?: boolean;
  moreDetails?: any;
  onRestoreDraft?: (draft: any) => void;

  // Secondary Details (F3 Drawer)
  moreDetailsBadgeCount?: number;
  renderMoreDetailsDrawer?: (isOpen: boolean, onClose: () => void) => React.ReactNode;

  // Stock Drilldown Integration
  onOpenStockDrilldown?: (item: VoucherLineItem) => void;

  // Variant Matrix & Product Slot Overrides (Domain-Agnostic standard)
  renderVariantMatrix?: (props: {
    isOpen: boolean;
    product: any;
    onClose: () => void;
    onAddVariants: (items: VoucherLineItem[]) => void;
  }) => React.ReactNode;
  renderCreateVariant?: (props: {
    isOpen: boolean;
    product: any;
    onClose: () => void;
    onVariantCreated: (variant: any) => void;
  }) => React.ReactNode;
  onSelectProductWithVariants?: (product: any) => void;

  // Slot Override for Right Pane (defaults to built-in live preview)
  renderRightPane?: () => React.ReactNode;
}
