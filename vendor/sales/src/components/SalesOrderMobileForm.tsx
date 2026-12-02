import React from 'react';
import { SalesOrderFormPageMobileView } from './SalesOrderFormPage.mobile';
import { useSalesOrderMobileForm, UseSalesOrderMobileFormOptions } from '../hooks/useSalesOrderMobileForm';

export interface SalesOrderFormPageMobileProps extends UseSalesOrderMobileFormOptions {}

export const SalesOrderMobileForm: React.FC<SalesOrderFormPageMobileProps> = ({
  onClose,
  onSuccess,
  orderId,
}) => {
  const form = useSalesOrderMobileForm({ onClose, onSuccess, orderId });
  return <SalesOrderFormPageMobileView form={form} onClose={onClose} />;
};

export const SalesOrderFormPageMobile = SalesOrderMobileForm;
