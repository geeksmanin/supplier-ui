import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useQuickVariantCreateForm } from '../hooks/useQuickVariantCreateForm';
import { QuickVariantCreateModalProps } from './QuickVariantCreateModal.types';
import { QuickVariantCreateModalDesktop } from './QuickVariantCreateModal.desktop';
import { QuickVariantCreateModalMobile } from './QuickVariantCreateModal.mobile';

export type { QuickVariantCreateModalProps };

export const QuickVariantCreateModal: React.FC<QuickVariantCreateModalProps> = ({
  isOpen,
  product,
  existingVariants,
  onClose,
  onSuccess,
}) => {
  const isMobile = useIsMobile();
  const viewProps = useQuickVariantCreateForm({
    isOpen,
    product,
    existingVariants,
    onClose,
    onSuccess,
  });

  if (!isOpen || !product) return null;

  return isMobile ? (
    <QuickVariantCreateModalMobile {...viewProps} />
  ) : (
    <QuickVariantCreateModalDesktop {...viewProps} />
  );
};
