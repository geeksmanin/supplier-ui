import React from 'react';
import { AgentConfig, HelpDeskIcon } from '@geeksman/core-ui';
import { SupportAgentView } from './SupportAgentView';

export const customerTicketingAgentConfig: AgentConfig = {
  id: 'agent-ticket',
  slug: 'ticket',
  name: 'Help Desk',
  subtitle: '24/7 Customer Help Desk',
  description: 'Log inquiries, raise support tickets with operational cards, track resolutions, and chat with technical engineers.',
  isVerified: true,
  isPinned: true,
  avatarBg: 'transparent',
  avatarIcon: React.createElement(HelpDeskIcon, { size: 36 }),
  searchPlaceholder: 'Describe your issue or search tickets...',
  applications: ['customer'],
  tags: ['customer', 'support', 'helpdesk', 'ticketing'],
  component: SupportAgentView,
  headerActions: [
    {
      id: 'call_support',
      label: '📞 Priority Helpline',
      action: (ctx) => {
        if (ctx.showToast) {
          ctx.showToast('Connecting to 24/7 Priority Support Helpline...', 'info');
        }
      },
    },
  ],
  quickPrompts: [
    { id: 'open', label: 'Raise Support Ticket', prompt: 'I want to raise a new support ticket' },
    { id: 'status', label: 'Check Ticket Status', prompt: 'What is the status of my tickets?' },
    { id: 'human', label: 'Talk to Support Staff', prompt: 'Connect me with human support staff' },
  ],
};
