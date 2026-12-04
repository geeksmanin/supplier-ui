import React from 'react';
import { useIsMobile } from '@geeksman/core-ui';
import { useCustomerSelfProfileAgent } from './useCustomerSelfProfileAgent';
import { CustomerSelfProfileTabDesktop } from './CustomerSelfProfileTab.desktop';
import { CustomerSelfProfileTabMobile } from './CustomerSelfProfileTab.mobile';

export const CustomerSelfProfileTab: React.FC = () => {
  const isMobile = useIsMobile();
  const state = useCustomerSelfProfileAgent();

  const initials = (state.formData.display_name || 'CP')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const viewProps = { ...state, initials };

  if (isMobile) {
    return <CustomerSelfProfileTabMobile {...viewProps} />;
  }
  return <CustomerSelfProfileTabDesktop {...viewProps} />;
};

export default CustomerSelfProfileTab;
