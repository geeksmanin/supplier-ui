import {
  PricingFieldSource,
  BatchPricingSummary,
  VariantPricingResponse,
  UpsertVariantBatchPricingInput,
} from './pricingMath';

export interface BatchPricingModalApplyPayload {
  batchCode: string;
  mrp: number;
  salePrice: number;
  saleDiscount: number;
  barcode: string;
  lastEditedField: PricingFieldSource;
}

export interface BatchPricingModalProps {
  isOpen: boolean;
  onClose: () => void;
  variantId: string;
  itemName?: string;
  initialBatchCode?: string;
  initialMrp?: number;
  initialSalePrice?: number;
  initialSaleDiscount?: number;
  initialBarcode?: string;
  allowSalePriceAboveMRP?: boolean;
  persistToBackend?: boolean;
  onFetchVariantPricing?: (variantId: string) => Promise<VariantPricingResponse | null>;
  onCheckDuplicateBarcode?: (code: string, excludeVariantId?: string) => Promise<{ exists: boolean; conflictOwnerId?: string }>;
  onSaveVariantBatchPricing?: (variantId: string, payload: UpsertVariantBatchPricingInput) => Promise<VariantPricingResponse>;
  onApply: (payload: BatchPricingModalApplyPayload) => void;
}

export interface BatchPricingModalViewProps {
  onClose: () => void;
  itemName?: string;
  batchCode: string;
  setBatchCode: (val: string) => void;
  mrp: number;
  salePrice: number;
  saleDiscount: number;
  barcode: string;
  setBarcode: (val: string) => void;
  pricingError: string;
  barcodeError: string;
  setBarcodeError: (val: string) => void;
  batches: BatchPricingSummary[];
  loading: boolean;
  persistToBackend: boolean;
  onSelectBatch: (b: BatchPricingSummary) => void;
  onUpdatePricing: (mrp: number, sp: number, disc: number, changed: 'mrp' | 'sale_price' | 'sale_discount') => void;
  onValidateBarcode: (val: string) => Promise<boolean>;
  onSubmit: (e: React.FormEvent) => void;
}

