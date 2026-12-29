import React from 'react';
import { useMediaQuery, ConfirmModal } from '@geeksman/core-ui';
import { useVariantList } from '../../hooks/useVariantList';
import { VariantListDesktop } from './VariantList.desktop';
import { VariantListMobile } from './VariantList.mobile';

export type { VariantItem } from './VariantList.types';

export const VariantList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const {
    props,
    deleteVariantModalOpen,
    confirmDeleteVariant,
    setDeleteVariantModalOpen,
    setVariantToDelete,
    deleteAttributeModalOpen,
    confirmDeleteAttribute,
    setDeleteAttributeModalOpen,
    setAttributeToDelete,
  } = useVariantList();

  return (
    <>
      {isDesktop ? <VariantListDesktop {...props} /> : <VariantListMobile {...props} />}
      <ConfirmModal
        isOpen={deleteVariantModalOpen}
        title="Delete Variant"
        message="Are you sure you want to delete this variant? This action cannot be undone."
        onConfirm={confirmDeleteVariant}
        onCancel={() => {
          setDeleteVariantModalOpen(false);
          setVariantToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
      <ConfirmModal
        isOpen={deleteAttributeModalOpen}
        title="Delete Attribute"
        message="Are you sure you want to delete this option attribute? This action cannot be undone."
        onConfirm={confirmDeleteAttribute}
        onCancel={() => {
          setDeleteAttributeModalOpen(false);
          setAttributeToDelete(null);
        }}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </>
  );
};
