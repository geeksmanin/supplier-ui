import { CatalogueAttribute } from '../hooks/useQuickVariantCreate';

export interface QuickVariantCreateModalProps {
  isOpen: boolean;
  product: any;
  existingVariants?: any[];
  onClose: () => void;
  onSuccess: (createdVariant: any) => void;
}

export interface QuickVariantCreateViewProps {
  isOpen: boolean;
  productName: string;
  attributesList: CatalogueAttribute[];
  loadingAttributes: boolean;
  submitting: boolean;
  selectedAttrs: Record<string, string>;
  effectiveName: string;
  skuCode: string;
  mrp: string;
  purchaseRate: string;
  salePrice: string;
  barcode: string;
  errorMsg: string;
  onAttrChange: (attrId: string, valId: string) => void;
  onNameChange: (val: string) => void;
  onSkuChange: (val: string) => void;
  onMrpChange: (val: string) => void;
  onPurchaseRateChange: (val: string) => void;
  onSalePriceChange: (val: string) => void;
  onBarcodeChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}
