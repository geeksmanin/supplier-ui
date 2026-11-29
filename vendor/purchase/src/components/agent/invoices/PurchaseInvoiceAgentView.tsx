import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { PurchaseInvoiceAgentViewDesktop, PurchaseInvoiceAgentViewDesktopProps } from './PurchaseInvoiceAgentView.desktop';
import { PurchaseInvoiceAgentViewMobile, PurchaseInvoiceAgentViewMobileProps } from './PurchaseInvoiceAgentView.mobile';

export interface PurchaseInvoiceAgentViewProps extends PurchaseInvoiceAgentViewDesktopProps, PurchaseInvoiceAgentViewMobileProps {}

export const PurchaseInvoiceAgentView: React.FC<PurchaseInvoiceAgentViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <PurchaseInvoiceAgentViewDesktop {...props} />;
  }

  return <PurchaseInvoiceAgentViewMobile {...props} />;
};

export default PurchaseInvoiceAgentView;
export * from './PurchaseInvoiceAgentView.desktop';
export * from './PurchaseInvoiceAgentView.mobile';

