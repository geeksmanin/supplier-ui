import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { BankAccountSectionProps, BankAccountItem } from './BankAccount.types';
import { BankAccountSectionDesktop } from './BankAccountSection.desktop';
import { BankAccountSectionMobile } from './BankAccountSection.mobile';

export type { BankAccountItem, BankAccountSectionProps };
export { BankAccountSectionDesktop, BankAccountSectionMobile };

export const BankAccountSection: React.FC<BankAccountSectionProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <BankAccountSectionDesktop {...props} />;
  }

  return <BankAccountSectionMobile {...props} />;
};

export default BankAccountSection;
