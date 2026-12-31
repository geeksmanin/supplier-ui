import React, { useState, useCallback } from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useCustomerTickets } from '@geeksman/ticketing';
import { TicketDetailDesktop } from './TicketDetail.desktop';
import { TicketDetailMobile } from './TicketDetail.mobile';

export const TicketDetail: React.FC<any> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 1025px)');
  const { updateCustomerTicket } = useCustomerTickets();
  const [copied, setCopied] = useState(false);

  const onShare = useCallback(() => {
    const run = async () => {
      try {
        const shareUrl = `${window.location.origin}/#/tickets?ticketId=${props.selectedTicket?.id}`;
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy link:', err);
      }
    };
    void run();
  }, [props.selectedTicket?.id]);

  const onResolve = useCallback(() => {
    const run = async () => {
      if (!props.selectedTicket) return;
      try {
        await updateCustomerTicket(props.selectedTicket.id, { status: 'resolved' });
        if (props.refreshTickets) props.refreshTickets();
        props.setSelectedTicket({ ...props.selectedTicket, status: 'RESOLVED' });
        if (!isDesktop && props.setShowInfoDrawer) props.setShowInfoDrawer(false);
      } catch (err) {
        console.error(err);
      }
    };
    void run();
  }, [props.selectedTicket, props.refreshTickets, props.setSelectedTicket, props.setShowInfoDrawer, isDesktop, updateCustomerTicket]);

  return isDesktop ? (
    <TicketDetailDesktop {...props} copied={copied} onShare={onShare} onResolve={onResolve} />
  ) : (
    <TicketDetailMobile {...props} copied={copied} onShare={onShare} onResolve={onResolve} />
  );
};
