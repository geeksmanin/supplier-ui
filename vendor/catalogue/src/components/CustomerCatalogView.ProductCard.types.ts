import { resolveMediaUrl } from '@geeksman/core-ui';
import { CatalogueItem } from '../hooks/useCatalogue';

export const DEFAULT_PLACEHOLDER = '/assets/pharmaceutical-placeholder-premium.png';

export const resolveProductImageUrl = (url?: string): string => {
  if (!url || typeof url !== 'string' || !url.trim()) {
    return DEFAULT_PLACEHOLDER;
  }
  const clean = url.trim();
  if (clean.startsWith('data:') || clean.startsWith('blob:')) {
    return clean;
  }
  return resolveMediaUrl(clean) || DEFAULT_PLACEHOLDER;
};

export interface ProductCardProps {
  product: CatalogueItem;
  quantity: number;
  onQtyChange: (delta: number) => void;
  onSetQty: (qty: number) => void;
  onAddToCart: (variant?: any) => void;
  onUpdateCartQty?: (qty: number) => void;
  inCartQty?: number;
  onOpenDetails: () => void;
}

export interface ProductCardViewProps extends ProductCardProps {
  variants: any[];
  hasVariants: boolean;
  selectedVariantId: string;
  onSelectVariantId: (id: string) => void;
  selectedVariant: any;
  displayImg: string;
  activePrice: number;
  activeMrp: number;
  inStock: boolean;
}
