import { CatalogueItem } from '../hooks/useCatalogue';

export interface ProductDetailBottomSheetProps {
  product: CatalogueItem | null;
  onClose: () => void;
  onAddToCart: (product: CatalogueItem, quantity: number, variant?: any) => void;
}

export interface ProductDetailBottomSheetViewProps {
  product: CatalogueItem;
  variants: any[];
  selectedVariantId: string;
  onSelectVariant: (id: string) => void;
  displayImg: string;
  activePrice: number;
  activeMrp: number;
  inStock: boolean;
  quantity: number;
  onSetQuantity: (qty: number) => void;
  onQtyDelta: (delta: number) => void;
  isAdded: boolean;
  totalPrice: number;
  onAddClick: () => void;
  onClose: () => void;
}
