import React from 'react';

export interface DocumentLineItem {
  product_id?: string;
  variant_id?: string;
  product_name_snapshot?: string;
  sku?: string;
  hsn_code_snapshot?: string;
  quantity: number;
  unit_price: number;
  tax_percent?: number;
  tax_amount?: number;
  line_total?: number;
  [key: string]: any;
}

export interface QuickQuantityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: DocumentLineItem) => void;
  initialItem?: DocumentLineItem | null;
  variants?: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  editIndex?: number | null;
  title?: string;
}

export interface QuickQuantityModalViewProps {
  isOpen: boolean;
  onClose: () => void;
  variants: any[];
  setVariants?: React.Dispatch<React.SetStateAction<any[]>>;
  editIndex?: number | null;
  title?: string;
  qtyInputRef: React.RefObject<HTMLInputElement>;
  selectedVariantId: string;
  productName: string;
  setProductName: (val: string) => void;
  sku: string;
  setSku: (val: string) => void;
  hsn: string;
  quantity: number;
  setQuantity: (val: number) => void;
  unitPrice: number;
  setUnitPrice: (val: number) => void;
  taxPercent: number;
  setTaxPercent: (val: number) => void;
  taxAmount: number;
  lineTotal: number;
  loadingHsn: boolean;
  showAdvancedFields: boolean;
  setShowAdvancedFields: (val: boolean) => void;
  onSelectVariant: (variantId: string, extraMeta?: any) => void;
  onSelectHsn: (hsnValue: string, extraMeta?: any) => void;
  onSubmit: (e: React.FormEvent) => void;
}
