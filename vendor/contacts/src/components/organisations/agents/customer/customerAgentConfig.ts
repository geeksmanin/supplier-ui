import React from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { CustomerProfileAgent } from './CustomerProfileAgent';

export const customerProfileAgentConfig: AgentConfig = {
  id: 'agent-customer-profile',
  slug: 'my-businesses',
  name: 'My Businesses',
  subtitle: 'Manage companies, GSTIN & billing entities',
  description: 'Verified official assistant for viewing, onboarding, and managing your company profiles, statutory GSTIN/PAN licenses, and billing addresses.',
  isVerified: true,
  isPinned: true,
  avatarBg: '#FFF7ED',
  avatarIcon: 'my-businesses',
  searchPlaceholder: 'Search businesses by name, GSTIN...',
  applications: ['customer'],
  tags: ['customer', 'profile', 'my-businesses', 'contacts'],
  component: CustomerProfileAgent as any,
  tabs: [
    {
      id: 'workspace',
      label: 'MY BUSINESSES',
      component: ({ agent, context, onBack }: any) => {
        return React.createElement(CustomerProfileAgent, { agent, context, onBack });
      },
    },
  ],
};

export const customerBusinessAgentConfig = customerProfileAgentConfig;

// Auto-register customer agent in Agent Registry
registerAgent(customerProfileAgentConfig);

