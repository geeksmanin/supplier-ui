export interface VariantItem {
  id: string;
  productId: string;
  name: string;
  description: string;
  sku: string;
  hsn: string;
  weight: number;
  dimensions: string;
  barcodes: string[];
  tags: string[];
  attributes: Array<{
    attributeId: string;
    attributeName: string;
    attributeValueId: string;
    value: string;
  }>;
  status: string;
  isBatchTrackingEnabled: boolean;
  isSerialTrackingEnabled: boolean;
  isPricelistManaged?: boolean;
  isBatchLevelPricingEnabled?: boolean;
  minOrderQuantity?: number;
  orderMultiple?: number;
  imagePaths?: string[];
  mrp?: number;
  salePrice?: number;
  packings?: Array<{ name: string; size: number; is_default: boolean; remarks: string }>;
}
