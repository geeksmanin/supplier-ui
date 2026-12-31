import React from 'react';

export interface VariantFormData {
  productId: string;
  name: string;
  sku: string;
  description: string;
  barcodes: string;
  tags: string;
  weight: number;
  dimensions: string;
  selectedAttrs: Array<{ attributeId: string; valueId: string }>;
  isBatchTrackingEnabled: boolean;
  isExpiryEnabled: boolean;
  isSerialTrackingEnabled: boolean;
  minOrderQuantity: number;
  orderMultiple: number;
  externalId: string;
  externalSource: string;
  videoUrl: string;
  mediaMetadata: any;
  isPricelistManaged: boolean;
  isBatchLevelPricingEnabled: boolean;
  imagePaths: string[];
  mrp: number;
  salePrice: number;
  packings: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
  status: string;
}

export interface GeneratedVariantItem {
  name: string;
  sku: string;
  hsn: string;
  weight: number;
  dimensions: string;
  barcodes?: string;
  attributes: Record<number, number>;
  attrTexts: string[];
  is_batch_tracking_enabled?: boolean;
  is_expiry_enabled?: boolean;
  is_serial_tracking_enabled?: boolean;
  is_pricelist_managed?: boolean;
  is_batch_level_pricing_enabled?: boolean;
  min_order_quantity?: number;
  order_multiple?: number;
  minOrderQuantity?: number;
  orderMultiple?: number;
  image_paths?: string[];
  mrp?: number;
  sale_price?: number;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
}

export interface VariantFormPageProps {
  isEdit: boolean;
  id?: string;
  loading: boolean;
  formData: VariantFormData;
  setFormData: React.Dispatch<React.SetStateAction<VariantFormData>>;
  handleChange: (fields: Partial<VariantFormData>) => void;
  productsList: { id: string; name: string }[];
  attributesList: any[];
  isBulkMode: boolean;
  setIsBulkMode: (v: boolean) => void;
  bulkSelectedValues: Record<string, string[]>;
  setBulkSelectedValues: React.Dispatch<React.SetStateAction<Record<string, string[]>>>;
  generatedVariants: GeneratedVariantItem[];
  setGeneratedVariants: React.Dispatch<React.SetStateAction<GeneratedVariantItem[]>>;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  handleCancel: () => void;
  hasDraft: boolean;
  draftTime: string | null;
  handleRestoreDraft: () => void;
  handleDismissDraft: () => void;
}
