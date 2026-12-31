import React from 'react';
import { useMediaQuery } from '@geeksman/core-ui';
import { useLeadsPipeline } from '../hooks/useLeadsPipeline';
import { LeadsPipelineDesktop } from './LeadsPipeline.desktop';
import { LeadsPipelineMobile } from './LeadsPipeline.mobile';

export const LeadsPipeline: React.FC = () => {
  const isDesktop = useMediaQuery('(min-width: 768px)');
  const subProps = useLeadsPipeline();

  return isDesktop ? (
    <LeadsPipelineDesktop {...subProps} />
  ) : (
    <LeadsPipelineMobile {...subProps} />
  );
};
