import React from 'react';
import { QuickModalBaseProps } from '@geeksman/core-ui';

export interface QuickProductFieldConfig {
  showProductType?: boolean;
  showCategory?: boolean;
  showGroup?: boolean;
  showBrand?: boolean;
  showUnit?: boolean;
  showSku?: boolean;
  showHsn?: boolean;
  showGstRate?: boolean;
  showMrp?: boolean;
  showSalePrice?: boolean;
  showPurchasePrice?: boolean;
  showDescription?: boolean;
}

export interface QuickProductInitialValues {
  name?: string;
  product_type?: string;
  sku?: string;
  hsn?: string;
  gst_rate?: number | string;
  unit?: string;
  category_id?: string;
  group_id?: string;
  brand_id?: string;
  mrp?: number | string;
  sale_price?: number | string;
  purchase_price?: number | string;
  description?: string;
}

export interface QuickProductModalProps
  extends QuickModalBaseProps<any, QuickProductFieldConfig> {
  initialValues?: QuickProductInitialValues;
}

export interface QuickProductOption {
  id: string;
  name: string;
}

export interface QuickProductModalViewProps {
  isOpen: boolean;
  fieldConfig: Required<QuickProductFieldConfig>;
  name: string;
  setName: (v: string) => void;
  productType: string;
  setProductType: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;
  categories: QuickProductOption[];
  groupId: string;
  setGroupId: (v: string) => void;
  groups: QuickProductOption[];
  brandId: string;
  setBrandId: (v: string) => void;
  brands: QuickProductOption[];
  unit: string;
  setUnit: (v: string) => void;
  sku: string;
  setSku: (v: string) => void;
  hsn: string;
  setHsn: (v: string) => void;
  gstRate: string;
  setGstRate: (v: string) => void;
  mrp: string;
  setMrp: (v: string) => void;
  salePrice: string;
  setSalePrice: (v: string) => void;
  purchasePrice: string;
  setPurchasePrice: (v: string) => void;
  description: string;
  setDescription: (v: string) => void;
  saving: boolean;
  error: string | null;
  onOpenFullForm: () => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  onFormKeyDown: (e: React.KeyboardEvent<HTMLFormElement>) => void;
}
