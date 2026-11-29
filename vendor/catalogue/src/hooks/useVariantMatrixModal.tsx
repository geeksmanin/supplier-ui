import {
  useProductVariant,
  UseVariantMatrixModalOptions,
  UseVariantMatrixModalReturn,
} from './useProductVariant';

export type { UseVariantMatrixModalOptions, UseVariantMatrixModalReturn };

/**
 * Common hook for managing the Product Variant Matrix Multi-Select Modal
 * with Excel-style drag-to-fill quantity, attribute filtering, and auto-fetching.
 *
 * Backed by useProductVariant (Rule 15 Zero Duplicate Fetching).
 */
export function useVariantMatrixModal({
  onAddVariants,
  onClose,
}: UseVariantMatrixModalOptions): UseVariantMatrixModalReturn {
  const {
    isMatrixOpen,
    isMatrixLoading,
    activeProduct,
    openVariantMatrix,
    closeVariantMatrix,
    renderVariantMatrixModal,
  } = useProductVariant({ onAddVariants, onCloseMatrix: onClose });

  return {
    isOpen: isMatrixOpen,
    isLoading: isMatrixLoading,
    activeProduct,
    openVariantMatrix,
    closeVariantMatrix,
    renderVariantMatrixModal,
  };
}
