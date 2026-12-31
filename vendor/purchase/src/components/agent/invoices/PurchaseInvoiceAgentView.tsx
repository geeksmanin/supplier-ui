import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseInvoiceAgentView } from '../../../hooks/usePurchaseInvoiceAgentView';
import { PurchaseInvoiceAgentViewDesktop, PurchaseInvoiceAgentViewDesktopProps } from './PurchaseInvoiceAgentView.desktop';
import { PurchaseInvoiceAgentViewMobile, PurchaseInvoiceAgentViewMobileProps } from './PurchaseInvoiceAgentView.mobile';

export interface PurchaseInvoiceAgentViewProps extends PurchaseInvoiceAgentViewDesktopProps, PurchaseInvoiceAgentViewMobileProps {}

export const PurchaseInvoiceAgentView: React.FC<PurchaseInvoiceAgentViewProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const state = usePurchaseInvoiceAgentView();

  if (isDesktop) {
    return <PurchaseInvoiceAgentViewDesktop {...props} {...state} />;
  }

  return <PurchaseInvoiceAgentViewMobile {...props} {...state} />;
};

export default PurchaseInvoiceAgentView;
export * from './PurchaseInvoiceAgentView.desktop';
export * from './PurchaseInvoiceAgentView.mobile';
