import React from 'react';
import { AgentConfig, CustomerCareIcon } from '@geeksman/core-ui';
import { StaffTicketAgentView } from './StaffTicketAgentView';
import { StaffTicketInboxTab } from './StaffTicketInboxTab';
import { fetchTicketThreadMetrics } from '../hooks/useTicketThreads';

export const staffTicketingAgentConfig: AgentConfig = {
  id: 'agent-support',
  slug: 'support',
  name: 'Customer Care',
  type: 'triage',
  subtitle: 'Ticket Queue, Triage & Resolution',
  description: 'Manage incoming customer issues, triage tickets, reassign specialists, and resolve inquiries.',
  isVerified: true,
  isPinned: true,
  avatarBg: 'transparent',
  avatarIcon: React.createElement(CustomerCareIcon, { size: 36 }),
  searchPlaceholder: 'Search tickets, customers, or queues...',
  applications: ['samwad', 'staff'],
  tags: ['samwad', 'staff', 'support', 'helpdesk', 'ticketing'],
  showBottomNav: true,
  getBadges: async (ctx) => {
    try {
      const metrics = await fetchTicketThreadMetrics(ctx?.currentUserId);
      const count = metrics.totalOpen;
      const formatted = count > 999 ? `${(count / 1000).toFixed(1)}k Open` : `${count} Open`;
      return {
        unreadCount: metrics.unreadCount,
        openCount: metrics.totalOpen,
        badgeLabel: count > 0 ? formatted : undefined,
      };
    } catch {
      return { unreadCount: 0, openCount: 0 };
    }
  },
  component: StaffTicketAgentView,
  tabs: [
    {
      id: 'tickets',
      label: 'TICKETS & QUEUE',
      component: StaffTicketInboxTab,
      showBottomNav: true,
    },
  ],
  headerActions: [
    {
      id: 'urgent_filter',
      label: '🔥 Filter Urgent',
      action: (ctx) => {
        if (ctx.showToast) ctx.showToast('Filtering to urgent priority tickets', 'info');
      },
    },
    {
      id: 'my_tickets',
      label: '👤 Assigned to Me',
      action: (ctx) => {
        if (ctx.showToast) ctx.showToast('Showing tickets assigned to you', 'info');
      },
    },
  ],
  quickPrompts: [
    { id: 'open_queue', label: '📋 View Open Queue', prompt: 'Show all open tickets requiring attention' },
    { id: 'escalated', label: '🔥 Escalated Tickets', prompt: 'List urgent priority tickets' },
    { id: 'unassigned', label: '👥 Unassigned Tickets', prompt: 'Show all unassigned tickets' },
  ],
};
