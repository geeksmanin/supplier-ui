import { Ticket, TicketSortOption, FilterTab } from './components/types';

export const isPurchaseTicket = (t: Ticket): boolean => {
  const tt = (t.ticket_type || '').toLowerCase();
  const rt = (t.reference_type || '').toLowerCase();
  return (
    tt === 'purchase_order' ||
    tt === 'purchase_requisition' ||
    tt === 'rfq' ||
    tt === 'purchase' ||
    rt === 'purchase_order' ||
    rt === 'purchase_requisition' ||
    rt === 'rfq' ||
    rt === 'po' ||
    rt === 'purchase'
  );
};

export const isSalesOrderTicket = (t: Ticket): boolean => {
  const tt = (t.ticket_type || '').toLowerCase();
  const rt = (t.reference_type || '').toLowerCase();
  return (
    tt === 'order_chat' ||
    tt === 'sales_order' ||
    tt === 'order' ||
    rt === 'sales_order' ||
    rt === 'order'
  );
};

export const isEnquiryTicket = (t: Ticket): boolean => {
  const tt = (t.ticket_type || '').toLowerCase();
  const rt = (t.reference_type || '').toLowerCase();
  return (
    tt === 'enquiry' ||
    tt === 'sales_enquiry' ||
    tt === 'quotation' ||
    tt === 'sales_quotation' ||
    rt === 'enquiry' ||
    rt === 'sales_enquiry' ||
    rt === 'quotation' ||
    rt === 'sales_quotation'
  );
};

export const isSupportChatTicket = (t: Ticket): boolean => {
  const tt = (t.ticket_type || '').toLowerCase();
  const rt = (t.reference_type || '').toLowerCase();
  return tt === 'support_chat' || rt === 'support_chat';
};

export const getTicketDisplayTitle = (t: Ticket): string => {
  if (!t) return '';
  const isGeneric = !t.title || t.title === 'Support Chat' || t.title === 'Org Account' || t.title === 'Support';
  if (t.ticket_type === 'support_chat') {
    if (t.subscription_name) return t.subscription_name;
    if (!isGeneric) return t.title;
    if (t.owner_name) return t.owner_name;
    if (t.caller_name) return t.caller_name;
    if (typeof t.created_by === 'object' && t.created_by?.name) return t.created_by.name;
  }
  if (isGeneric) {
    if (t.owner_name) return t.owner_name;
    if (t.caller_name) return t.caller_name;
    if (typeof t.created_by === 'object' && t.created_by?.name) return t.created_by.name;
  }
  return t.title || t.ticket_number || (t.id ? `TKT-${t.id.substring(0, 8).toUpperCase()}` : 'Ticket');
};

export const doesTicketMatchTab = (t: Ticket, tab: FilterTab): boolean => {
  const hasQueryTypes = tab.query_type_ids && tab.query_type_ids.length > 0;
  const hasRefTypes = tab.reference_types && tab.reference_types.length > 0;

  const matchesRefTypes = (): boolean => {
    const rt = tab.reference_types;
    if (t.ticket_type && rt.includes(t.ticket_type)) return true;
    if ((!t.ticket_type || t.ticket_type === 'general') && rt.includes('general')) return true;
    if (t.reference_type && rt.includes(t.reference_type)) return true;
    return false;
  };

  if (hasQueryTypes && hasRefTypes) {
    const matchQuery = Boolean(t.query_type_id && tab.query_type_ids.includes(t.query_type_id));
    return matchQuery && matchesRefTypes();
  }
  if (hasQueryTypes) {
    return Boolean(t.query_type_id && tab.query_type_ids.includes(t.query_type_id));
  }
  if (hasRefTypes) {
    return matchesRefTypes();
  }
  return false;
};

const compareRefs = (refA?: string, refB?: string, desc = true): number => {
  if (!refA && !refB) return 0;
  if (!refA) return 1;
  if (!refB) return -1;
  const numA = Number(refA);
  const numB = Number(refB);
  if (!isNaN(numA) && !isNaN(numB)) {
    return desc ? numB - numA : numA - numB;
  }
  return desc ? refB.localeCompare(refA) : refA.localeCompare(refB);
};

export const sortTickets = (ticketList: Ticket[], sortBy: TicketSortOption): Ticket[] => {
  return [...ticketList].sort((a, b) => {
    if (sortBy === 'CREATED_DESC') {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (bTime !== aTime) return bTime - aTime;
      return compareRefs(a.reference_id, b.reference_id, true);
    }
    if (sortBy === 'CREATED_ASC') {
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      if (aTime !== bTime) return aTime - bTime;
      return compareRefs(a.reference_id, b.reference_id, false);
    }
    if (sortBy === 'RECENT_ACTIVITY') {
      const aTime = (a as any).last_message_time || (a as any).updated_at || a.created_at
        ? new Date((a as any).last_message_time || (a as any).updated_at || a.created_at).getTime()
        : 0;
      const bTime = (b as any).last_message_time || (b as any).updated_at || b.created_at
        ? new Date((b as any).last_message_time || (b as any).updated_at || b.created_at).getTime()
        : 0;
      if (bTime !== aTime) return bTime - aTime;
      return compareRefs(a.reference_id, b.reference_id, true);
    }
    if (sortBy === 'EXTERNAL_REF_DESC') {
      const refDiff = compareRefs(a.reference_id, b.reference_id, true);
      if (refDiff !== 0) return refDiff;
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return bTime - aTime;
    }
    if (sortBy === 'EXTERNAL_REF_ASC') {
      const refDiff = compareRefs(a.reference_id, b.reference_id, false);
      if (refDiff !== 0) return refDiff;
      const aTime = a.created_at ? new Date(a.created_at).getTime() : 0;
      const bTime = b.created_at ? new Date(b.created_at).getTime() : 0;
      return aTime - bTime;
    }
    return 0;
  });
};

export const flattenCommentsTree = (commentsTree: any[]): any[] => {
  const result: any[] = [];
  const recurse = (list: any[]) => {
    if (!Array.isArray(list)) return;
    for (const c of list) {
      if (!c) continue;
      result.push(c);
      if (c.replies && c.replies.length > 0) recurse(c.replies);
    }
  };
  recurse(commentsTree);
  return result.sort((a, b) => {
    const aTime = a?.created_at ? new Date(a.created_at).getTime() : 0;
    const bTime = b?.created_at ? new Date(b.created_at).getTime() : 0;
    return aTime - bTime;
  });
};

export const formatActivityAsSystemComment = (act: any) => {
  let details: any = {};
  try {
    details = typeof act.details === 'string' ? JSON.parse(act.details) : act.details || {};
  } catch {}

  let content = `Ticket ${act.event_type || 'activity'}`;
  if (act.event_type === 'transferred') {
    content = `Ticket transferred to ${details.new_to_name || details.new_staff_id || 'new team/staff'} by ${act.actor_name || 'System'}${details.reason ? ` (Reason: ${details.reason})` : ''}`;
  } else if (act.event_type === 'assigned') {
    content = `Ticket assigned to ${details.new_to_name || details.assigned_staff_id || details.new_staff_id || 'staff'} by ${act.actor_name || 'System'}`;
  } else if (act.event_type === 'status_changed') {
    content = `Ticket status changed to ${details.new_status || details.status || 'updated'} by ${act.actor_name || 'System'}`;
  }

  return {
    id: `act_${act.id || act.activity_id || act.created_at || 'activity'}`,
    content,
    created_at: act.created_at,
    created_by: { id: act.actor_id || 'system', name: act.actor_name || 'System' },
    created_by_id: act.actor_id || 'system',
    is_system: true,
    metadata: { is_system: true, event_type: act.event_type, details },
  };
};
