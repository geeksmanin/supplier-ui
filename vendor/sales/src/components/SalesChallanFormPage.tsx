import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesChallanFormPageDesktop } from './SalesChallanFormPage.desktop';
import { SalesChallanFormPageMobile } from './SalesChallanFormPage.mobile';
import { useSalesChallanForm } from '../hooks/useSalesChallanForm';

export const SalesChallanFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const sharedProps = useSalesChallanForm();

  if (isDesktop) {
    return <SalesChallanFormPageDesktop {...sharedProps} />;
  }

  return <SalesChallanFormPageMobile {...sharedProps} />;
};
