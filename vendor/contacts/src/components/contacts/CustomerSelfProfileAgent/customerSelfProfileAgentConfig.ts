import React from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { CustomerSelfProfileTab } from './CustomerSelfProfileTab';

export const customerSelfProfileAgentConfig: AgentConfig = {
  id: 'agent-customer-self-profile',
  slug: 'my-profile',
  name: 'My Profile',
  subtitle: 'Manage personal details, addresses, documents & bank accounts',
  description:
    'Official self-service assistant to view and update your personal profile, picture, phone numbers, emails, addresses, KYC documents, bank accounts, and linked companies.',
  isVerified: true,
  isPinned: true,
  avatarBg: '#ffffff',
  avatarIcon: 'customer-self-profile',
  searchPlaceholder: 'Search profile...',
  applications: ['customer'],
  tags: ['customer', 'self-profile', 'my-profile', 'profile', 'addresses', 'documents', 'bank'],
  tabs: [
    {
      id: 'profile',
      label: 'MY PROFILE',
      component: () => React.createElement(CustomerSelfProfileTab),
    },
  ],
};

registerAgent(customerSelfProfileAgentConfig);
