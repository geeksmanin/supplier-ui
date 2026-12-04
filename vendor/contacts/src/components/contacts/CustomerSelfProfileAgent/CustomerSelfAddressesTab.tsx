import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useCustomerSelfProfileAgent } from './useCustomerSelfProfileAgent';
import { CustomerSelfAddressesTabDesktop } from './CustomerSelfAddressesTab.desktop';
import { CustomerSelfAddressesTabMobile } from './CustomerSelfAddressesTab.mobile';

export const CustomerSelfAddressesTab: React.FC = () => {
  const isMobile = useIsMobile();
  const state = useCustomerSelfProfileAgent();

  if (isMobile) {
    return <CustomerSelfAddressesTabMobile {...state} />;
  }
  return <CustomerSelfAddressesTabDesktop {...state} />;
};

export default CustomerSelfAddressesTab;
