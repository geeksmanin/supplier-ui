import React from 'react';
import { BarcodeQRScannerModalProps } from '@geeksman/core-ui';
import { CatalogueItem } from '../../hooks/useCatalogue';

export type ProductSelectionMode = 'variant' | 'product' | 'both';

export type ProductTypeFilter =
  | 'goods'
  | 'service'
  | 'raw_material'
  | 'finished_goods'
  | 'composite'
  | string;

export interface ProductSelectorItem extends Partial<CatalogueItem> {
  id: string | number;
  name: string;
  variant_id?: string;
  product_id?: string | number;
  product_name?: string;
  variant_name?: string;
  product_type?: string;
  sku?: string;
  barcode?: string;
  uom?: string;
  selling_price?: number;
  mrp?: number;
  cost_price?: number;
  available_quantity?: number;
  image_url?: string;
  is_variant?: boolean;
}

export interface ProductSelectorProps {
  /** Selected ID (variant_id or product_id) */
  value: string | number | null | undefined;
  /** Selection change callback */
  onChange: (value: string, item: ProductSelectorItem | null) => void;
  /** Filter selection targets: 'variant' | 'product' | 'both' (default: 'both') */
  selectionMode?: ProductSelectionMode;
  /** Filter by product type (e.g. ['goods', 'raw_material']) */
  productTypes?: ProductTypeFilter[];
  /** Input placeholder */
  placeholder?: string;
  /** Disabled state */
  disabled?: boolean;
  /** Required validation */
  required?: boolean;
  /** Clearable */
  clearable?: boolean;
  /** Toggle embedded QR/barcode scanner trigger button (default: true) */
  showScanner?: boolean;
  /** Toggle Rule 13 "Small Box" preview card (default: true) */
  showPreview?: boolean;
  /** Custom props passed to BarcodeQRScannerModal */
  scannerProps?: Partial<BarcodeQRScannerModalProps>;
  /** Custom style for the select container */
  style?: React.CSSProperties;
  /** Custom class name */
  className?: string;
  /** Preloaded selected entity */
  selectedItem?: ProductSelectorItem | null;
  /** Direct scan success hook */
  onScanSuccess?: (item: ProductSelectorItem) => void;
  /** Toggle price display in dropdown option rows (default: true) */
  showPrice?: boolean;
}

// Aliases for convenience
export type ProductSelectItem = ProductSelectorItem;
export type ProductSelectProps = ProductSelectorProps;
