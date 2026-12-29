import React from 'react';
import { useMediaQuery, ConfirmModal } from '@geeksman/core-ui';
import { useProductList } from '../../hooks/useProductList';
import { ProductListDesktop } from './ProductList.desktop';
import { ProductListMobile } from './ProductList.mobile';

export type { Variant, Product, MetadataItem } from './ProductList.types';

export const ProductList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const { props, deleteModalOpen, confirmDeleteProduct, setDeleteModalOpen, setProductToDelete } = useProductList();

  return (
    <>
      {isDesktop ? <ProductListDesktop {...props} /> : <ProductListMobile {...props} />}
      <ConfirmModal
        isOpen={deleteModalOpen}
        title="Delete Product"
        message="Are you sure you want to delete this product? All associated variants and metadata will also be removed."
        onConfirm={confirmDeleteProduct}
        onCancel={() => {
          setDeleteModalOpen(false);
          setProductToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </>
  );
};

export type ProductListProps = typeof ProductList;
