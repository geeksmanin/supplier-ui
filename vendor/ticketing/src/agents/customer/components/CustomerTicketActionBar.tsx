import React, { useCallback } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CustomerTicketActionBarProps } from './CustomerTicketActionBar.types';
import { CustomerTicketActionBarDesktop } from './CustomerTicketActionBar.desktop';
import { CustomerTicketActionBarMobile } from './CustomerTicketActionBar.mobile';
import { CustomerTicketCategory } from '../../../types/customerSupport';

export const CustomerTicketActionBar: React.FC<CustomerTicketActionBarProps> = ({
  onOpenOpCard,
  disabled = false,
  subscriptionOnly = false,
  className = '',
  style = {},
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  const handleTriggerAction = useCallback(
    (category: CustomerTicketCategory) => {
      onOpenOpCard(
        category === 'SUBSCRIPTION'
          ? { category, reference_type: 'subscription', subject: 'Subscription & License Key Inquiry' }
          : { category }
      );
    },
    [onOpenOpCard]
  );

  if (isDesktop) {
    return (
      <CustomerTicketActionBarDesktop
        onTriggerAction={handleTriggerAction}
        disabled={disabled}
        subscriptionOnly={subscriptionOnly}
        className={className}
        style={style}
      />
    );
  }

  return (
    <CustomerTicketActionBarMobile
      onTriggerAction={handleTriggerAction}
      disabled={disabled}
      subscriptionOnly={subscriptionOnly}
      className={className}
      style={style}
    />
  );
};
