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
