import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { CustomerTicketFormDesktop } from './CustomerTicketForm.desktop';
import { CustomerTicketFormMobile } from './CustomerTicketForm.mobile';
import { useCustomerTicketForm, CustomerTicketFormProps } from './useCustomerTicketForm';

export type { CustomerTicketFormProps };

export const CustomerTicketForm: React.FC<CustomerTicketFormProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  const viewProps = useCustomerTicketForm(props);
  return isDesktop ? (
    <CustomerTicketFormDesktop {...viewProps} />
  ) : (
    <CustomerTicketFormMobile {...viewProps} />
  );
};
