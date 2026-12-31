import React from 'react';
import { UIRegistry } from '@geeksman/core-ui';
import { StaffSupportTicketsPage } from './agents/staff/StaffSupportTicketsPage';
import { TicketForm } from './components/TicketForm/TicketForm';
import { TicketSettings } from './components/TicketSettings/TicketSettings';
import { findTicketByReference, fetchTicketActivities } from './hooks/useCustomerTickets';

export function registerTicketingModule() {
  UIRegistry.registerCoreDataBridge({
    findTicketByReference,
    fetchTicketActivities,
  });
  UIRegistry.registerRoute({
    path: '/tickets',
    title: 'Support Tickets',
    element: React.createElement(StaffSupportTicketsPage),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/tickets/new',
    title: 'New Support Ticket',
    element: React.createElement(TicketForm, { mode: 'create' }),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/tickets/:id/edit',
    title: (path: string) => {
      const parts = path.split('?')[0].split('/');
      const editIdx = parts.indexOf('edit');
      const id = editIdx > 0 ? parts[editIdx - 1] : '';
      return id ? `Edit Ticket #${id.slice(0, 8)}` : 'Edit Support Ticket';
    },
    element: React.createElement(TicketForm, { mode: 'edit' }),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/tickets/settings',
    title: 'Ticket Settings',
    element: React.createElement(TicketSettings),
    isProtected: true,
  });

  UIRegistry.registerRoute({
    path: '/tickets/:id',
    title: (path: string) => {
      const parts = path.split('?')[0].split('/');
      const id = parts[parts.length - 1] || '';
      return id ? `Ticket #${id.slice(0, 8)}` : 'Ticket Details';
    },
    element: React.createElement(StaffSupportTicketsPage),
    isProtected: true,
  });

  UIRegistry.registerNavItem({
    id: 'ticketing-list',
    label: 'Support Tickets',
    path: '/tickets',
    icon: React.createElement('svg', {
      width: '18',
      height: '18',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('path', { d: 'M2 9a3 3 0 0 0 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 0 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z' }),
      React.createElement('path', { d: 'M9 5v14' }),
      React.createElement('path', { d: 'M15 5v14' })
    ),
    section: 'extended',
    parentId: 'crm-main',
  });

  UIRegistry.registerNavItem({
    id: 'ticket-settings',
    label: 'Ticket Settings',
    path: '/tickets/settings',
    icon: React.createElement('svg', {
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth: '2',
      strokeLinecap: 'round',
      strokeLinejoin: 'round'
    },
      React.createElement('circle', { cx: '12', cy: '12', r: '3' }),
      React.createElement('path', { d: 'M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z' })
    ),
    section: 'extended',
    parentId: 'crm-main',
  });

  UIRegistry.registerSearchItem({
    id: 'search-tickets',
    title: 'All tickets',
    description: 'View and manage support tickets',
    category: 'Tickets',
    keywords: ['tickets', 'support', 'helpdesk', 'issues'],
    action: (navigate) => navigate('/tickets'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-new-ticket',
    title: 'Create ticket',
    description: 'Open a new support ticket',
    category: 'Actions',
    keywords: ['new ticket', 'create', 'support'],
    action: (navigate) => navigate('/tickets/new'),
  });

  UIRegistry.registerSearchItem({
    id: 'search-ticket-settings',
    title: 'Ticket Settings',
    description: 'Configure query types, subqueries, and ticket routing rules',
    category: 'Settings',
    keywords: ['ticket settings', 'query types', 'subqueries', 'support settings', 'routing rules', 'helpdesk'],
    action: (navigate) => navigate('/tickets/settings'),
  });

  // Register internal notification opener to resolve ticket navigation without route conflicts
  UIRegistry.registerNotificationOpener({
    id: 'ticketing-notification-opener',
    name: 'Support Tickets Opener',
    priority: 50,
    canHandle: (n) => {
      const link = n.link || '';
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      const type = n.type || '';
      return (
        n.entity_name === 'ticket' ||
        type === 'support_ticket' ||
        type === 'support_chat' ||
        !!meta.ticket_id ||
        link.includes('/tickets/') ||
        link.includes('/support')
      );
    },
    open: (n, navigate) => {
      const meta = typeof n.metadata === 'string' ? (() => { try { return JSON.parse(n.metadata); } catch { return {}; } })() : (n.metadata || {});
      const ticketId = meta.ticket_id || n.entity_id || (n.link?.match(/\/tickets\/([^\/?#]+)/)?.[1]);
      const refId = meta.reference_id;
      const convId = meta.conversation_id;

      if (ticketId) {
        (window as any).activeTicketId = ticketId;
      }
      if (refId) {
        (window as any).activeReferenceId = refId;
      }
      if (convId) {
        (window as any).activeConversationId = convId;
      }

      window.dispatchEvent(
        new CustomEvent('ticket_opened', {
          detail: { ticketId, referenceId: refId, conversationId: convId, notification: n },
        })
      );

      if (ticketId) {
        navigate(`/tickets/${ticketId}`);
        return true;
      }
      if (n.link) {
        navigate(n.link);
        return true;
      }
      return false;
    },
  });
}
