import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { SalesChallanFormPageDesktop } from './SalesChallanFormPage.desktop';
import { SalesChallanFormPageMobile } from './SalesChallanFormPage.mobile';
import { SalesChallanSeriesBanner } from './SalesChallanSeriesBanner';
import { useSalesChallanForm } from '../hooks/useSalesChallanForm';

export const SalesChallanFormPage: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const sharedProps = useSalesChallanForm();

  return (
    <>
      <SalesChallanSeriesBanner
        documentSeries={sharedProps.documentSeries}
        isEdit={sharedProps.isEdit}
        isView={sharedProps.isView}
      />
      {isDesktop ? (
        <SalesChallanFormPageDesktop {...sharedProps} />
      ) : (
        <SalesChallanFormPageMobile {...sharedProps} />
      )}
    </>
  );
};
