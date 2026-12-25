import React, { useEffect, useRef } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CustomerSubscriptionsAgentProps } from './CustomerSubscriptionsAgent.types';
import { useCustomerSubscriptionsAgent } from './useCustomerSubscriptionsAgent';
import { CustomerSubscriptionsAgentDesktop } from './CustomerSubscriptionsAgent.desktop';
import { CustomerSubscriptionsAgentMobile } from './CustomerSubscriptionsAgent.mobile';
import { SubscriptionRenewModal } from '../../components/SubscriptionRenewModal';
import { SubscriptionBuyModal } from './components/SubscriptionBuyModal';

export * from './CustomerSubscriptionsAgent.types';

export const CustomerSubscriptionsAgent: React.FC<CustomerSubscriptionsAgentProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const {
    viewProps,
    sortedOrganisations,
    isRenewOpen,
    setIsRenewOpen,
    selectedSubForRenew,
    isBuyOpen,
    setIsBuyOpen,
    buyOrgId,
    fetchSubs,
    renewCustomerSubscription,
    buyCustomerSubscription,
  } = useCustomerSubscriptionsAgent(props);

  const showBuyLicense = viewProps.showBuyLicense !== false;
  const showRenewPlan = viewProps.showRenewPlan !== false;
  const renewCardContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (showRenewPlan && isRenewOpen) {
      requestAnimationFrame(() => {
        renewCardContainerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  }, [showRenewPlan, isRenewOpen, selectedSubForRenew?.id]);

  const renewCardNode = showRenewPlan ? (
    <div ref={renewCardContainerRef}>
      <SubscriptionRenewModal
        key={selectedSubForRenew?.id || 'renew-card'}
        inlineCard
        isOpen={isRenewOpen}
        onClose={() => setIsRenewOpen(false)}
        subscription={selectedSubForRenew}
        onSuccess={fetchSubs}
        onRenewSubscription={renewCustomerSubscription}
      />
    </div>
  ) : null;

  return (
    <>
      {isDesktop ? (
        <CustomerSubscriptionsAgentDesktop {...viewProps} renewCardNode={renewCardNode} />
      ) : (
        <CustomerSubscriptionsAgentMobile {...viewProps} renewCardNode={renewCardNode} />
      )}
      {showBuyLicense && (
        <SubscriptionBuyModal
          key={buyOrgId || 'buy-modal'}
          isOpen={isBuyOpen}
          onClose={() => setIsBuyOpen(false)}
          organisations={sortedOrganisations}
          initialOrgId={buyOrgId}
          onSuccess={fetchSubs}
          onBuySubscription={buyCustomerSubscription}
        />
      )}
    </>
  );
};
