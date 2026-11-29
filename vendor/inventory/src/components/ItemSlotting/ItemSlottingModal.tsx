import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useItemSlottingForm } from '../../hooks/useItemSlottingForm';
import { ItemSlottingModalProps } from './ItemSlottingModal.types';
import { ItemSlottingModalDesktop } from './ItemSlottingModal.desktop';
import { ItemSlottingModalMobile } from './ItemSlottingModal.mobile';

export const ItemSlottingModal: React.FC<ItemSlottingModalProps> = (props) => {
  const isMobile = useIsMobile();
  const form = useItemSlottingForm(props);

  if (!props.isOpen) return null;

  if (isMobile) {
    return <ItemSlottingModalMobile {...props} form={form} />;
  }

  return <ItemSlottingModalDesktop {...props} form={form} />;
};

export default ItemSlottingModal;
export * from './ItemSlottingModal.types';
