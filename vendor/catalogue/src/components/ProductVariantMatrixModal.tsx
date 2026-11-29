import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { ProductVariantMatrixModalProps } from './ProductVariantMatrixModal.types';
import { useProductVariantMatrix } from './useProductVariantMatrix';
import { ProductVariantMatrixModalDesktop } from './ProductVariantMatrixModal.desktop';
import { ProductVariantMatrixModalMobile } from './ProductVariantMatrixModal.mobile';
import './ProductVariantMatrixModal.css';

export * from './ProductVariantMatrixModal.types';
export { ProductVariantMatrixModalDesktop } from './ProductVariantMatrixModal.desktop';
export { ProductVariantMatrixModalMobile } from './ProductVariantMatrixModal.mobile';

export const ProductVariantMatrixModal: React.FC<ProductVariantMatrixModalProps> = (props) => {
  const isMobile = useIsMobile();
  const matrix = useProductVariantMatrix(props);

  if (!props.isOpen || !props.product) {
    return null;
  }

  if (isMobile) {
    return <ProductVariantMatrixModalMobile {...props} matrix={matrix} />;
  }

  return <ProductVariantMatrixModalDesktop {...props} matrix={matrix} />;
};

export default ProductVariantMatrixModal;
