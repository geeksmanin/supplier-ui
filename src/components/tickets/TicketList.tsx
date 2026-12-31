import React, { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useMediaQuery } from '@geeksman/core-ui';
import { TicketListDesktop } from './TicketList.desktop';
import { TicketListMobile } from './TicketList.mobile';

export const TicketList: React.FC<any> = (props) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const isDesktop = useMediaQuery('(min-width: 1025px)');

  useEffect(() => {
    const q = searchParams.get('search');
    if (q && q !== props.searchQuery && props.setSearchQuery) {
      props.setSearchQuery(q);
    }
    const status = searchParams.get('status');
    if (status && status !== props.statusFilter && props.setStatusFilter) {
      props.setStatusFilter(status);
    }
  }, [searchParams]);

  return isDesktop ? (
    <TicketListDesktop {...props} searchParams={searchParams} setSearchParams={setSearchParams} />
  ) : (
    <TicketListMobile {...props} searchParams={searchParams} setSearchParams={setSearchParams} />
  );
};
