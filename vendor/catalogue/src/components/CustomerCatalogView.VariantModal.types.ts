import { CatalogueItem } from '../hooks/useCatalogue';

export interface VariantModalProps {
  product: CatalogueItem | null;
  onClose: () => void;
  onAddToCart: (variant: any, quantity: number) => void;
}

export interface VariantModalViewProps {
  product: CatalogueItem;
  variants: any[];
  displayImg: string;
  quantities: Record<string, number>;
  addedMap: Record<string, boolean>;
  onQtyChange: (variantId: string | number, delta: number) => void;
  onAdd: (variant: any) => void;
  onClose: () => void;
}
