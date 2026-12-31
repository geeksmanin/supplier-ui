export interface SubscriptionSelectorResult {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  licenseNumber: string;
  durationMonths: number;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  resources: Array<{
    variant_id: string;
    resource_type: string;
    display_name: string;
    included_quantity: number;
    purchased_headroom: number;
    active_quantity: number;
    addon_purchase_rate: number;
    addon_renewal_rate: number;
  }>;
}

export interface SubscriptionProductSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (result: SubscriptionSelectorResult) => void;
  initialProductId?: string;
  initialVariantId?: string;
}

export interface SubscriptionProductSelectorViewProps {
  isOpen: boolean;
  onClose: () => void;
  loading: boolean;
  products: any[];
  selectedProduct: any;
  availableVariants: any[];
  selectedProductId: string;
  selectedVariantId: string;
  licenseNumber: string;
  setLicenseNumber: (val: string) => void;
  durationMonths: number;
  setDurationMonths: (val: number) => void;
  unitPrice: number;
  setUnitPrice: (val: number) => void;
  quantity: number;
  setQuantity: (val: number) => void;
  onGenerateLicense: () => void;
  onProductChange: (prodId: string) => void;
  onVariantChange: (varId: string) => void;
  onConfirmSelection: () => void;
}
