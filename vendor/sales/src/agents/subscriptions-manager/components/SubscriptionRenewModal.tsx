import React from 'react';
import { createPortal } from 'react-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { SubscriptionRenewModalProps } from './SubscriptionRenewModal.types';
import { SubscriptionRenewModalDesktop } from './SubscriptionRenewModal.desktop';
import { SubscriptionRenewModalMobile } from './SubscriptionRenewModal.mobile';
import { useSubscriptionRenewModal } from './useSubscriptionRenewModal';

export * from './SubscriptionRenewModal.types';

export const SubscriptionRenewModal: React.FC<SubscriptionRenewModalProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const viewProps = useSubscriptionRenewModal(props);

  const modalNode = isDesktop ? (
    <SubscriptionRenewModalDesktop {...viewProps} />
  ) : (
    <SubscriptionRenewModalMobile {...viewProps} />
  );

  if (!props.inlineCard && typeof document !== 'undefined' && document.body) {
    return createPortal(modalNode, document.body);
  }
  return modalNode;
};
