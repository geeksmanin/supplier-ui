import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { StaffProfileAgentProps } from './StaffProfileAgent.types';
import { useStaffProfileAgent } from './useStaffProfileAgent';
import { StaffProfileAgentDesktop } from './StaffProfileAgent.desktop';
import { StaffProfileAgentMobile } from './StaffProfileAgent.mobile';

export * from './StaffProfileAgent.types';
export * from './useStaffProfileAgent';

export const StaffProfileAgent: React.FC<StaffProfileAgentProps> = (props) => {
  const isDesktop = useMediaQuery('(min-width: 900px)');
  const viewProps = useStaffProfileAgent(props, isDesktop);

  if (isDesktop) {
    return <StaffProfileAgentDesktop {...viewProps} />;
  }

  return <StaffProfileAgentMobile {...viewProps} />;
};
