import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { ProductVariantMatrixModalProps } from './ProductVariantMatrixModal.types';
import { useProductVariantMatrix } from './useProductVariantMatrix';
import { ProductVariantMatrixModalDesktop } from './ProductVariantMatrixModal.desktop';
import { ProductVariantMatrixModalMobile } from './ProductVariantMatrixModal.mobile';
import { QuickVariantCreateModal } from './QuickVariantCreateModal';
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

  return (
    <>
      {isMobile ? (
        <ProductVariantMatrixModalMobile {...props} matrix={matrix} />
      ) : (
        <ProductVariantMatrixModalDesktop {...props} matrix={matrix} />
      )}
      <button
        type="button"
        data-testid="matrix-add-variant-btn"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          matrix.setIsCreateVariantOpen(true);
        }}
        style={{
          position: 'fixed',
          top: '20px',
          right: '68px',
          zIndex: 1045,
          padding: '6px 12px',
          borderRadius: '8px',
          border: '1px solid #4f46e5',
          backgroundColor: '#eef2ff',
          color: '#4338ca',
          fontSize: '0.78rem',
          fontWeight: 700,
          cursor: 'pointer',
          boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
        }}
      >
        + Add Variant
      </button>
      {matrix.isCreateVariantOpen && (
        <QuickVariantCreateModal
          key={`matrix-quick-variant-${String(props.product?.id || props.product?.product_id || 'new')}`}
          isOpen={matrix.isCreateVariantOpen}
          product={props.product}
          onClose={() => matrix.setIsCreateVariantOpen(false)}
          onSuccess={matrix.handleAppendCreatedVariant}
        />
      )}
    </>
  );
};

export default ProductVariantMatrixModal;
