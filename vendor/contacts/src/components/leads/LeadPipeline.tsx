import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLeadPipeline } from './useLeadPipeline';
import { LeadsDesktop } from './Leads.desktop';
import { LeadsMobile } from './Leads.mobile';

export type { Lead, LeadsProps } from './LeadPipeline.types';

export const LeadPipeline: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const props = useLeadPipeline();

  return isDesktop ? <LeadsDesktop {...props} /> : <LeadsMobile {...props} />;
};
