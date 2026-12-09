import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketOperationCardProps } from './TicketOperationCard.types';
import { TicketOperationCardDesktop } from './TicketOperationCard.desktop';
import { TicketOperationCardMobile } from './TicketOperationCard.mobile';
import { useTicketOperationForm } from '../hooks/useTicketOperationForm';

export * from './TicketOperationCard.types';

export const TicketOperationCard: React.FC<TicketOperationCardProps> = ({
  onClose,
  prefill,
  organisations = [],
  portalPolicy,
  orders = [],
  subscriptions = [],
  invoices = [],
  queryTypes = [],
  loadingOrderLines = false,
  onFetchOrderLines,
  onSubmit,
  isSubmitting = false,
}) => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const form = useTicketOperationForm({
    prefill,
    organisations,
    portalPolicy,
    orders,
    subscriptions,
    invoices,
    queryTypes,
    loadingOrderLines,
    onFetchOrderLines,
    onSubmit,
    onClose,
  });

  const viewProps = {
    onClose,
    organisations,
    orders,
    subscriptions,
    invoices,
    queryTypes,
    loadingOrderLines,
    onFetchOrderLines,
    form,
    submitting: isSubmitting || form.isSubmitting,
  };

  return isDesktop ? <TicketOperationCardDesktop {...viewProps} /> : <TicketOperationCardMobile {...viewProps} />;
};
