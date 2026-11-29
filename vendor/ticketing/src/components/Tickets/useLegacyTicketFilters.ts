import { useMemo } from 'react';
import { Ticket, TicketSortOption, FilterTab } from './components/types';
import { doesTicketMatchTab, sortTickets } from './ticketHelpers';

export interface UseLegacyTicketFiltersParams {
  tickets: Ticket[];
  notifications: any[];
  filterTabs: FilterTab[];
  currentUserId: string;
  showArchived: boolean;
  ticketTypeFilter: string;
  selectedCustomerFilter: string;
  searchQuery: string;
  dateRangeFilter: string;
  customStartDate: string;
  customEndDate: string;
  statusFilter: string;
  sortBy: TicketSortOption;
}

export function useLegacyTicketFilters({
  tickets,
  notifications,
  filterTabs,
  currentUserId,
  showArchived,
  ticketTypeFilter,
  selectedCustomerFilter,
  searchQuery,
  dateRangeFilter,
  customStartDate,
  customEndDate,
  statusFilter,
  sortBy,
}: UseLegacyTicketFiltersParams) {
  const ticketUnreadMap = useMemo<Record<string, number>>(() => {
    const map: Record<string, number> = {};
    if (!notifications || !Array.isArray(notifications)) return map;
    for (const n of notifications) {
      if (n.is_read) continue;
      if (n.type !== 'ticket_update' && n.type !== 'support_chat' && n.type !== 'chat_reply' && n.type !== 'order_chat') continue;
      let meta: any = n.metadata;
      if (typeof meta === 'string' && meta) {
        try { meta = JSON.parse(meta); } catch { meta = null; }
      }
      let targetTicketId: string | null = null;
      if (meta && (meta.entity_name === 'ticket' || meta.entity_name === 'tickets' || meta.entity_name === 'support_ticket' || meta.entity_name === 'order_chat')) {
        targetTicketId = meta.entity_id || meta.ticket_id || null;
      }
      if (!targetTicketId && meta?.ticket_id) targetTicketId = meta.ticket_id;
      if (!targetTicketId && n.link) {
        const match = n.link.match(/\/(?:tickets|enquiries|orders)\/([a-zA-Z0-9_-]+)/);
        if (match) targetTicketId = match[1];
      }
      if (targetTicketId) map[targetTicketId] = (map[targetTicketId] || 0) + 1;
    }
    return map;
  }, [notifications]);

  const tabUnreadCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0, support_chat: 0, order_chat: 0, enquiry: 0, assigned_to_me: 0, unread: 0, general: 0 };
    filterTabs.forEach((tab) => { counts[tab.slug] = 0; counts[tab.id] = 0; });
    tickets.forEach((t) => {
      const unread = ticketUnreadMap[t.id] || (t.reference_id ? ticketUnreadMap[t.reference_id] : 0) || 0;
      if (unread <= 0) return;
      counts.all += unread;
      counts.unread += unread;
      if (currentUserId && (t.assigned_staff_id === currentUserId || (t as any).assigned_user_id === currentUserId)) counts.assigned_to_me += unread;
      filterTabs.forEach((tab) => {
        if (doesTicketMatchTab(t, tab)) {
          counts[tab.slug] = (counts[tab.slug] || 0) + unread;
          counts[tab.id] = (counts[tab.id] || 0) + unread;
        }
      });
    });
    return counts;
  }, [tickets, ticketUnreadMap, currentUserId, filterTabs]);

  const tabTotalCounts = useMemo(() => {
    const counts: Record<string, number> = { all: 0, support_chat: 0, order_chat: 0, enquiry: 0, assigned_to_me: 0, unread: 0, general: 0 };
    filterTabs.forEach((tab) => { counts[tab.slug] = 0; counts[tab.id] = 0; });
    tickets.forEach((t) => {
      if (!showArchived && t.status?.toLowerCase() === 'archived') return;
      counts.all += 1;
      const unread = ticketUnreadMap[t.id] || (t.reference_id ? ticketUnreadMap[t.reference_id] : 0) || 0;
      if (currentUserId && (t.assigned_staff_id === currentUserId || (t as any).assigned_user_id === currentUserId)) counts.assigned_to_me += 1;
      if (unread > 0) counts.unread += 1;
      filterTabs.forEach((tab) => {
        if (doesTicketMatchTab(t, tab)) {
          counts[tab.slug] = (counts[tab.slug] || 0) + 1;
          counts[tab.id] = (counts[tab.id] || 0) + 1;
        }
      });
    });
    return counts;
  }, [tickets, showArchived, currentUserId, ticketUnreadMap, filterTabs]);

  const scopedTickets = useMemo(() => {
    let startOfWeekTs = 0;
    let startOfMonthTs = 0;
    let startOfYearTs = 0;
    let customStartTs: number | null = null;
    let customEndTs: number | null = null;
    if (dateRangeFilter !== 'ALL') {
      const now = new Date();
      startOfWeekTs = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay(), 0, 0, 0, 0).getTime();
      startOfMonthTs = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0).getTime();
      startOfYearTs = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0).getTime();
      if (dateRangeFilter === 'CUSTOM') {
        if (customStartDate) customStartTs = new Date(customStartDate + 'T00:00:00').getTime();
        if (customEndDate) customEndTs = new Date(customEndDate + 'T23:59:59').getTime();
      }
    }
    const query = searchQuery.toLowerCase().trim();
    return tickets.filter((t) => {
      if (ticketTypeFilter) {
        if (ticketTypeFilter === 'assigned_to_me') {
          if (!(currentUserId && (t.assigned_staff_id === currentUserId || (t as any).assigned_user_id === currentUserId))) return false;
        } else if (ticketTypeFilter === 'unread') {
          if ((ticketUnreadMap[t.id] || (t.reference_id ? ticketUnreadMap[t.reference_id] : 0) || 0) <= 0) return false;
        } else {
          const matchedTab = filterTabs.find((tab) => tab.slug === ticketTypeFilter || tab.id === ticketTypeFilter || tab.name.toLowerCase() === ticketTypeFilter.toLowerCase());
          if (matchedTab) { if (!doesTicketMatchTab(t, matchedTab)) return false; }
          else if (t.ticket_type !== ticketTypeFilter && (t.ticket_type || 'general') !== ticketTypeFilter) return false;
        }
      }
      if (selectedCustomerFilter && t.owner_id !== selectedCustomerFilter) return false;
      if (dateRangeFilter !== 'ALL') {
        if (!t.created_at) return false;
        const ts = new Date(t.created_at).getTime();
        if (dateRangeFilter === 'THIS_WEEK' && ts < startOfWeekTs) return false;
        if (dateRangeFilter === 'THIS_MONTH' && ts < startOfMonthTs) return false;
        if (dateRangeFilter === 'THIS_YEAR' && ts < startOfYearTs) return false;
        if (dateRangeFilter === 'CUSTOM') {
          if (customStartTs !== null && ts < customStartTs) return false;
          if (customEndTs !== null && ts > customEndTs) return false;
        }
      }
      if (!query) return true;
      const displayNum = t.ticket_number || `TKT-${(t.id || '').substring(0, 8).toUpperCase()}`;
      const customerName = typeof t.created_by === 'object' && t.created_by !== null ? (t.created_by.name || t.created_by.display_name || '').toLowerCase() : '';
      const customerEmail = typeof t.created_by === 'object' && t.created_by !== null ? (t.created_by.email || t.created_by.mail || t.created_by.username || '').toLowerCase() : String(t.created_by || '').toLowerCase();
      return (
        displayNum.toLowerCase().includes(query) ||
        (t.id || '').toLowerCase().includes(query) ||
        (t.ticket_number || '').toLowerCase().includes(query) ||
        (t.title || '').toLowerCase().includes(query) ||
        (t.description || '').toLowerCase().includes(query) ||
        customerName.includes(query) ||
        customerEmail.includes(query) ||
        (t.reference_id || '').toLowerCase().includes(query) ||
        (t.caller_name || '').toLowerCase().includes(query) ||
        (t.caller_phone || '').toLowerCase().includes(query)
      );
    });
  }, [tickets, ticketTypeFilter, selectedCustomerFilter, searchQuery, dateRangeFilter, customStartDate, customEndDate, currentUserId, ticketUnreadMap, filterTabs]);

  const filteredTickets = useMemo(() => {
    const list = scopedTickets.filter((t) => {
      if (statusFilter && t.status?.toLowerCase() !== statusFilter.toLowerCase()) return false;
      if (!statusFilter && !showArchived && t.status?.toLowerCase() === 'archived') return false;
      return true;
    });
    return sortTickets(list, sortBy);
  }, [scopedTickets, statusFilter, showArchived, sortBy]);

  return { ticketUnreadMap, tabUnreadCounts, tabTotalCounts, scopedTickets, filteredTickets };
}
