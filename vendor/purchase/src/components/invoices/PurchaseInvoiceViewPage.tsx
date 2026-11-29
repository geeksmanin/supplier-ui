import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { usePurchaseInvoiceView } from '../../hooks/usePurchaseInvoiceView';
import { PurchaseInvoiceViewPageDesktop } from './PurchaseInvoiceViewPage.desktop';
import { PurchaseInvoiceViewPageMobile } from './PurchaseInvoiceViewPage.mobile';

export const PurchaseInvoiceViewPage: React.FC = () => {
  const view = usePurchaseInvoiceView();
  const isDesktop = useMediaQuery('(min-width: 768px)');

  if (isDesktop) {
    return <PurchaseInvoiceViewPageDesktop view={view} />;
  }

  return <PurchaseInvoiceViewPageMobile view={view} />;
};

export default PurchaseInvoiceViewPage;
