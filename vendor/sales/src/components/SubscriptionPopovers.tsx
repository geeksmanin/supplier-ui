import React from 'react';
import { SubscriptionHoverCard } from './SubscriptionHoverCard';
import { SubscriptionActionMenu } from './SubscriptionActionMenu';

export const SubscriptionPopovers: React.FC<any> = (props) => (
  <>
    <SubscriptionHoverCard {...props} />
    <SubscriptionActionMenu {...props} />
  </>
);
