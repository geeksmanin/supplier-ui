import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useSalesOrderFastForm, UseSalesOrderFastFormOptions } from '../hooks/useSalesOrderFastForm';
import { SalesOrderFastFormPageDesktop } from './SalesOrderFastFormPage.desktop';
import { SalesOrderFastFormPageMobile } from './SalesOrderFastFormPage.mobile';

export const SalesOrderFastFormPage: React.FC<UseSalesOrderFastFormOptions> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useSalesOrderFastForm(props);
  return isDesktop ? (
    <SalesOrderFastFormPageDesktop form={form} />
  ) : (
    <SalesOrderFastFormPageMobile form={form} />
  );
};
