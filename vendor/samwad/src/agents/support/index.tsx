import React from 'react';
import { registerSamwadAgent } from '../registry';
import { SamwadAgent } from '../types';
import { StaffTicketInboxTab, staffTicketingAgentConfig } from '@geeksman/ticketing';

export function getSupportAgentConfig(): SamwadAgent {
  return {
    ...staffTicketingAgentConfig,
    type: 'triage',
    showBottomNav: true,
    applications: ['samwad', 'staff'],
    tags: ['samwad', 'staff', 'support', 'helpdesk', 'ticketing'],
    tabs: [
      {
        id: 'tickets',
        label: 'TICKETS & QUEUE',
        showBottomNav: true,
        component: (tabProps: any) => (
          <StaffTicketInboxTab
            {...tabProps}
            context={tabProps.context as any}
            onNavigateToTab={(tabId: string) => tabProps.onNavigateToTab?.(tabId)}
          />
        ),
      },
    ],
    headerActions: [
      {
        id: 'all_tickets',
        label: 'All Active Tickets',
        action: (ctx) => ctx.showToast('Showing all active tickets', 'info'),
      },
      {
        id: 'urgent_filter',
        label: '⚠️ Filter Urgent',
        action: (ctx) => ctx.showToast('Filter to urgent priority tickets', 'info'),
      },
    ],
    quickPrompts: [
      { id: 'open_ticket', label: '🎫 Open Support Ticket', prompt: 'I want to raise a new support ticket' },
      { id: 'check_status', label: '🔍 Check Ticket Status', prompt: 'What is the status of my tickets?' },
      { id: 'human_staff', label: '💬 Talk to Support Staff', prompt: 'Connect me with human support staff' },
    ],
  };
}

// Defer registration until ES module evaluation finishes so ticketing <-> samwad circular import never hits TDZ
queueMicrotask(() => {
  registerSamwadAgent(getSupportAgentConfig());
});
