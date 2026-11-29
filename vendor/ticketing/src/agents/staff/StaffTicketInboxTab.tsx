import React from 'react';
import { AgentTabProps, useMediaQuery } from '@geeksman/core-ui';
import { useStaffTicketInboxTab } from '../hooks/useStaffTicketInboxTab';
import { StaffTicketInboxTabDesktop } from './StaffTicketInboxTab.desktop';
import { StaffTicketInboxTabMobile } from './StaffTicketInboxTab.mobile';

export interface StaffTicketInboxTabProps extends AgentTabProps {
  isMobile?: boolean;
}

export const StaffTicketInboxTab: React.FC<StaffTicketInboxTabProps> = (props) => {
  const isDesktopQuery = useMediaQuery('(min-width: 768px)');
  const state = useStaffTicketInboxTab(props.context);
  const isDesktop = props.isMobile === true ? false : (props.isMobile === false ? true : isDesktopQuery);
  return isDesktop ? (
    <StaffTicketInboxTabDesktop {...props} {...state} />
  ) : (
    <StaffTicketInboxTabMobile {...props} {...state} />
  );
};

export { StaffTicketInboxTabDesktop } from './StaffTicketInboxTab.desktop';
export { StaffTicketInboxTabMobile } from './StaffTicketInboxTab.mobile';
