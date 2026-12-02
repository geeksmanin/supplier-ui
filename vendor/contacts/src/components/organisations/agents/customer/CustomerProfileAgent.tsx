import React from 'react';
import { AgentConfig, AgentContext } from '@geeksman/core-ui';
import { BusinessProfileApiAdapter } from '../../cards/types';
import { BusinessWorkspace } from '../../BusinessWorkspace/BusinessWorkspace';

export interface CustomerProfileAgentProps {
  agent?: AgentConfig;
  context?: AgentContext;
  onBack?: () => void;
  profileApi?: BusinessProfileApiAdapter;
}

export const CustomerProfileAgent: React.FC<CustomerProfileAgentProps> = (props) => {
  return <BusinessWorkspace {...props} />;
};

export default CustomerProfileAgent;

