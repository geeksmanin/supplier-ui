import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useRenewSubscriptionModal } from '../hooks/useRenewSubscriptionModal';
import { RenewSubscriptionModalDesktop } from './RenewSubscriptionModal.desktop';
import { RenewSubscriptionModalMobile } from './RenewSubscriptionModal.mobile';

import type { RenewSubscriptionModalProps } from './RenewSubscriptionModal.types';
export type { RenewSubscriptionModalProps };

export const RenewSubscriptionModal: React.FC<RenewSubscriptionModalProps> = (props) => {
  const isMobile = useIsMobile();
  const state = useRenewSubscriptionModal(props);

  const viewProps = {
    isOpen: props.isOpen,
    onClose: props.onClose,
    subscription: props.subscription,
    loading: state.loading,
    durationMonths: state.durationMonths,
    setDurationMonths: state.setDurationMonths,
    pricingResult: state.pricingResult,
    showPricingOverride: state.showPricingOverride,
    setShowPricingOverride: state.setShowPricingOverride,
    customBaseRenewalPrice: state.customBaseRenewalPrice,
    setCustomBaseRenewalPrice: state.setCustomBaseRenewalPrice,
    desiredResources: state.desiredResources,
    onStep: state.handleStep,
    onUpdateResourceRate: state.handleUpdateResourceRate,
    onRenew: state.handleRenew,
  };

  return isMobile ? (
    <RenewSubscriptionModalMobile {...viewProps} />
  ) : (
    <RenewSubscriptionModalDesktop {...viewProps} />
  );
};
