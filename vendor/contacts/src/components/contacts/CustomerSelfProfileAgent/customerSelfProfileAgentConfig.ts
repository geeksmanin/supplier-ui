import React from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { CustomerSelfProfileTab } from './CustomerSelfProfileTab';
import { CustomerSelfAddressesTab } from './CustomerSelfAddressesTab';

export const customerSelfProfileAgentConfig: AgentConfig = {
  id: 'agent-customer-self-profile',
  slug: 'my-profile',
  name: 'My Profile',
  subtitle: 'Manage personal details, contact info & addresses',
  description:
    'Official self-service assistant to view and update your personal contact profile, phone, email, and saved delivery addresses.',
  isVerified: true,
  isPinned: true,
  avatarBg: '#e0f2fe',
  avatarIcon: '👤',
  searchPlaceholder: 'Search profile or addresses...',
  applications: ['customer'],
  tags: ['customer', 'self-profile', 'my-profile', 'profile', 'addresses'],
  tabs: [
    {
      id: 'profile',
      label: 'MY PROFILE',
      component: () => React.createElement(CustomerSelfProfileTab),
    },
    {
      id: 'addresses',
      label: 'MY ADDRESSES',
      component: () => React.createElement(CustomerSelfAddressesTab),
    },
  ],
};

registerAgent(customerSelfProfileAgentConfig);
