import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { PurchaseInvoiceListDesktop } from './PurchaseInvoiceList.desktop';
import { PurchaseInvoiceListMobile } from './PurchaseInvoiceList.mobile';
import { usePurchaseInvoiceList } from '../../hooks/usePurchaseInvoiceList';
import { usePurchaseInvoiceListMobile } from '../../hooks/usePurchaseInvoiceListMobile';

export const PurchaseInvoiceList: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const listProps = usePurchaseInvoiceList();
  const mobileProps = usePurchaseInvoiceListMobile();

  if (isDesktop) {
    return <PurchaseInvoiceListDesktop {...listProps} />;
  }

  return <PurchaseInvoiceListMobile {...mobileProps} />;
};
