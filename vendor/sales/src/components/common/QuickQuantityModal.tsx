import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { QuickQuantityModalProps } from './QuickQuantityModal.types';
import { useQuickQuantityModal } from './useQuickQuantityModal';
import { QuickQuantityModalDesktop } from './QuickQuantityModal.desktop';
import { QuickQuantityModalMobile } from './QuickQuantityModal.mobile';

export const QuickQuantityModal: React.FC<QuickQuantityModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useQuickQuantityModal(props);
  return isDesktop ? (
    <QuickQuantityModalDesktop {...viewProps} />
  ) : (
    <QuickQuantityModalMobile {...viewProps} />
  );
};
