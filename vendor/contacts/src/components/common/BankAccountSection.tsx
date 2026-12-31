import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BankAccountSectionProps, BankAccountItem, useBankAccountManager } from './BankAccount.types';
import { BankAccountSectionDesktopView } from './BankAccountSection.desktop';
import { BankAccountSectionMobileView } from './BankAccountSection.mobile';

export type { BankAccountItem, BankAccountSectionProps };

export const BankAccountSectionDesktop: React.FC<BankAccountSectionProps> = (props) => {
  const manager = useBankAccountManager(props);
  return <BankAccountSectionDesktopView {...props} manager={manager} />;
};

export const BankAccountSectionMobile: React.FC<BankAccountSectionProps> = (props) => {
  const manager = useBankAccountManager(props);
  return <BankAccountSectionMobileView {...props} manager={manager} />;
};

export const BankAccountSection: React.FC<BankAccountSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  return isDesktop ? <BankAccountSectionDesktop {...props} /> : <BankAccountSectionMobile {...props} />;
};

export default BankAccountSection;
