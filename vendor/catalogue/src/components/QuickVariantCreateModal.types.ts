import { CatalogueAttribute } from '../hooks/useQuickVariantCreate';

export interface QuickVariantCreateModalProps {
  isOpen: boolean;
  product: any;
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
  barcode: string;
  mrp: string;
  salePrice: string;
  purchasePrice: string;
  onAttrChange: (attrId: string, valId: string) => void;
  onNameChange: (val: string) => void;
  onSkuChange: (val: string) => void;
  onBarcodeChange: (val: string) => void;
  onMrpChange: (val: string) => void;
  onSalePriceChange: (val: string) => void;
  onPurchasePriceChange: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onClose: () => void;
}
