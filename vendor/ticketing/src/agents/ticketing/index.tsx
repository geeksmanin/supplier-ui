import React from 'react';
import { registerAgent, AgentConfig } from '@geeksman/core-ui';
import { ModernTicketIcon } from '../../components/icons/ModernTicketIcon';
import { TicketAgentView } from './TicketAgentView';

export { TicketAgentView };
export { TicketChatTab } from './tabs/TicketChatTab';
export { TicketListTab } from './tabs/TicketListTab';

export const customerTicketingAgentConfig: AgentConfig = {
  id: 'agent-ticket',
  slug: 'ticket',
  name: 'Support Agent',
  description: 'Log inquiries, create support tickets, track resolutions, and chat with technical engineers.',
  subtitle: '24/7 Customer Help Desk',
  isVerified: true,
  isPinned: true,
  avatarBg: 'transparent',
  avatarIcon: React.createElement(ModernTicketIcon, { size: 36 }),
  searchPlaceholder: 'Describe your issue or search tickets...',
  component: TicketAgentView,
  quickPrompts: [
    { id: 'open', label: 'Open Support Ticket', prompt: 'I want to raise a new support ticket' },
    { id: 'status', label: 'Check Ticket Status', prompt: 'What is the status of my tickets?' },
    { id: 'human', label: 'Talk to Support Staff', prompt: 'Connect me with human support staff' },
  ],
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
};

// Auto-register ticketing agent with Agent Registry
registerAgent(customerTicketingAgentConfig);
