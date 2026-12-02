import React from 'react';
import { MaxxPurchaseOrderImportPageDesktop } from './MaxxPurchaseOrderImportPage.desktop';
import { MaxxPurchaseOrderImportPageMobile } from './MaxxPurchaseOrderImportPage.mobile';
import {
  useMaxxPurchaseOrderImport,
  MaxxPurchaseOrderImportPageProps,
  PurchaseOrderImportPageProps,
} from './useMaxxPurchaseOrderImport';

export type { MaxxPurchaseOrderImportPageProps, PurchaseOrderImportPageProps };

export const MaxxPurchaseOrderImportPage: React.FC<MaxxPurchaseOrderImportPageProps> = (props) => {
  const { isMobile, commonProps } = useMaxxPurchaseOrderImport(props);
  return isMobile ? (
    <MaxxPurchaseOrderImportPageMobile {...commonProps} />
  ) : (
    <MaxxPurchaseOrderImportPageDesktop {...commonProps} />
  );
};

export const PurchaseOrderImportPage = MaxxPurchaseOrderImportPage;
export default MaxxPurchaseOrderImportPage;
