import React from 'react';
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

  return (
    <>
      {isDesktop ? (
        <CustomerSubscriptionsAgentDesktop {...viewProps} />
      ) : (
        <CustomerSubscriptionsAgentMobile {...viewProps} />
      )}
      <SubscriptionRenewModal
        key={selectedSubForRenew?.id || 'renew-modal'}
        isOpen={isRenewOpen}
        onClose={() => setIsRenewOpen(false)}
        subscription={selectedSubForRenew}
        onSuccess={fetchSubs}
        onRenewSubscription={renewCustomerSubscription}
      />
      <SubscriptionBuyModal
        key={buyOrgId || 'buy-modal'}
        isOpen={isBuyOpen}
        onClose={() => setIsBuyOpen(false)}
        organisations={sortedOrganisations}
        initialOrgId={buyOrgId}
        onSuccess={fetchSubs}
        onBuySubscription={buyCustomerSubscription}
      />
    </>
  );
};
