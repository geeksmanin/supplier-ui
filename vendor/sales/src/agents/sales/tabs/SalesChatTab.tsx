import React from 'react';
import { SalesChatTabDesktop } from './SalesChatTab.desktop';
import { SalesChatTabMobile } from './SalesChatTab.mobile';
import { SalesMessage, SalesChatTabProps } from './SalesChatTab.types';
import { useSalesChatTab } from './useSalesChatTab';

export type { SalesMessage, SalesChatTabProps };

export const SalesChatTab: React.FC<SalesChatTabProps> = (props) => {
  const { isMobile, viewProps } = useSalesChatTab(props);

  if (isMobile) {
    return <SalesChatTabMobile {...viewProps} />;
  }

  return <SalesChatTabDesktop {...viewProps} />;
};
