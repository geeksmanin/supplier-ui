import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BankAccountsCardProps } from './types';
import { BankAccountsCardDesktop } from './BankAccountsCard.desktop';
import { BankAccountsCardMobile } from './BankAccountsCard.mobile';

export const BankAccountsCard: React.FC<BankAccountsCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');

  if (isMobile) {
    return <BankAccountsCardMobile {...props} />;
  }

  return <BankAccountsCardDesktop {...props} />;
};

export { BankAccountsCardDesktop } from './BankAccountsCard.desktop';
export { BankAccountsCardMobile } from './BankAccountsCard.mobile';
export type { BankAccountsCardProps } from './types';
