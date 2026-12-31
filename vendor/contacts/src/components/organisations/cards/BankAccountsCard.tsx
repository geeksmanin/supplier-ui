import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BankAccountsCardProps } from './types';
import { useBankAccountsCard } from './useBankAccountsCard';
import { BankAccountsCardDesktopView } from './BankAccountsCard.desktop';
import { BankAccountsCardMobileView } from './BankAccountsCard.mobile';

export const BankAccountsCardDesktop: React.FC<BankAccountsCardProps> = (props) => {
  const state = useBankAccountsCard(props);
  return <BankAccountsCardDesktopView {...props} state={state} />;
};

export const BankAccountsCardMobile: React.FC<BankAccountsCardProps> = (props) => {
  const state = useBankAccountsCard(props);
  return <BankAccountsCardMobileView {...props} state={state} />;
};

export const BankAccountsCard: React.FC<BankAccountsCardProps> = (props) => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  return isMobile ? <BankAccountsCardMobile {...props} /> : <BankAccountsCardDesktop {...props} />;
};

export type { BankAccountsCardProps } from './types';
