import React, { useState, useEffect } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SupportAgentViewProps } from './SupportAgentView.types';
import { SupportAgentViewDesktop } from './SupportAgentView.desktop';
import { SupportAgentViewMobile } from './SupportAgentView.mobile';
import { useCustomerSupportAgent } from '../../hooks/useCustomerSupportAgent';

export * from './SupportAgentView.types';

export const SupportAgentView: React.FC<SupportAgentViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const support = useCustomerSupportAgent({
    customerId: props.context?.customerId,
  });

  const [mobileScreen, setMobileScreen] = useState<'LIST' | 'COMMON_CHAT' | 'TICKET_CHAT'>('LIST');

  useEffect(() => {
    if (support.activeView === 'COMMON_CHAT') {
      if (support.isOpCardOpen) {
        setMobileScreen('COMMON_CHAT');
      }
    } else if (support.activeView === 'TICKET_CHAT' && support.activeTicketId) {
      setMobileScreen('TICKET_CHAT');
    }
  }, [support.activeView, support.activeTicketId, support.isOpCardOpen]);

  if (isDesktop) {
    return <SupportAgentViewDesktop {...props} support={support} />;
  }

  return (
    <SupportAgentViewMobile
      {...props}
      support={support}
      mobileScreen={mobileScreen}
      setMobileScreen={setMobileScreen}
    />
  );
};

