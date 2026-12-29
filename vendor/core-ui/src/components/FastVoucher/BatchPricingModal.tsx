import React from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import { BatchPricingModalProps } from './BatchPricingModal.types';
import { useBatchPricingModal } from './useBatchPricingModal';
import { BatchPricingModalDesktop } from './BatchPricingModal.desktop';
import { BatchPricingModalMobile } from './BatchPricingModal.mobile';

export type { BatchPricingModalApplyPayload, BatchPricingModalProps } from './BatchPricingModal.types';

export const BatchPricingModal: React.FC<BatchPricingModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = useBatchPricingModal(props);

  if (!props.isOpen) return null;

  const viewProps = {
    onClose: props.onClose,
    itemName: props.itemName,
    persistToBackend: Boolean(props.persistToBackend),
    ...state,
  };

  return isDesktop ? <BatchPricingModalDesktop {...viewProps} /> : <BatchPricingModalMobile {...viewProps} />;
};
