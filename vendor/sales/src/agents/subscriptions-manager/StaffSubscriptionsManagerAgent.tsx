import React from 'react';
import { StaffSubscriptionsManagerAgentProps } from './StaffSubscriptionsManagerAgent.types';
import { StaffSubscriptionsManagerAgentDesktop } from './StaffSubscriptionsManagerAgent.desktop';
import { StaffSubscriptionsManagerAgentMobile } from './StaffSubscriptionsManagerAgent.mobile';
import { SubscriptionRenewModal } from './components/SubscriptionRenewModal';
import { SubscriptionAssignModal } from './components/SubscriptionAssignModal';
import { SubscriptionLogsDrawer } from './components/SubscriptionLogsDrawer';
import { useStaffSubscriptionsManagerAgent } from './useStaffSubscriptionsManagerAgent';

export * from './StaffSubscriptionsManagerAgent.types';

export const StaffSubscriptionsManagerAgent: React.FC<StaffSubscriptionsManagerAgentProps> = (props) => {
  const {
    isDesktop,
    viewProps,
    isRenewOpen,
    setIsRenewOpen,
    isAssignOpen,
    setIsAssignOpen,
    isLogsOpen,
    setIsLogsOpen,
    targetSub,
    fetchSubscriptionLogs,
  } = useStaffSubscriptionsManagerAgent(props);

  return (
    <>
      {isDesktop ? <StaffSubscriptionsManagerAgentDesktop {...viewProps} /> : <StaffSubscriptionsManagerAgentMobile {...viewProps} />}
      <SubscriptionRenewModal isOpen={isRenewOpen} onClose={() => setIsRenewOpen(false)} subscription={targetSub} onSuccess={viewProps.onSubscriptionUpdated} />
      <SubscriptionAssignModal isOpen={isAssignOpen} onClose={() => setIsAssignOpen(false)} subscription={targetSub} onSuccess={viewProps.onSubscriptionUpdated} />
      <SubscriptionLogsDrawer isOpen={isLogsOpen} onClose={() => setIsLogsOpen(false)} subscription={targetSub} fetchSubscriptionLogs={fetchSubscriptionLogs} />
    </>
  );
};
