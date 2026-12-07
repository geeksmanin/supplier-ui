import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CustomerAccountCardProps } from './CustomerAccountCard.types';
import { CustomerAccountCardDesktop } from './CustomerAccountCard.desktop';
import { CustomerAccountCardMobile } from './CustomerAccountCard.mobile';

export const CustomerAccountCard: React.FC<CustomerAccountCardProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? (
    <CustomerAccountCardDesktop {...props} />
  ) : (
    <CustomerAccountCardMobile {...props} />
  );
};
