import { VoucherLineItem } from '@geeksman/core-ui';
import type { useMobileVariantPicker } from './useMobileVariantPicker';

export type VariantFilterType = 'all' | 'subscription' | 'physical' | 'service' | ((v: any) => boolean);

export interface MobileVariantPickerSheetProps {
  isOpen: boolean;
  onClose: () => void;
  product: any;
  variantFilter?: VariantFilterType;
  onAddVariants: (items: VoucherLineItem[]) => void;
}

export type MobileVariantPickerSheetViewProps = MobileVariantPickerSheetProps & ReturnType<typeof useMobileVariantPicker>;

