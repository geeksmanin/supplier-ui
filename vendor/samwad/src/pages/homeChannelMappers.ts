import { getCurrentUser } from '@geeksman/core-ui';
import { ChannelItem } from './Home.mobile';
import { formatWhatsAppTime } from '../utils/formatTime';

export const BATCH_SIZE = 500;

export const staffDirectoryMap = new Map<string, string>();

export const mapTicketToChannelItem = (tkt: any): ChannelItem => {
  const customerName = tkt.caller_name || tkt.caller_phone || tkt.owner_name || 'Customer';
  const status = tkt.status || 'open';
  const tt = (tkt.ticket_type || tkt.type || '').toLowerCase();
  const rt = (tkt.reference_type || tkt.entity_type || '').toLowerCase();

  let channelType: 'order' | 'group' | 'direct' | 'enquiry' | 'purchase_order' | 'support' = 'direct';
  let iconType: 'order' | 'group' | 'direct' | 'enquiry' | 'purchase_order' | 'support' = 'direct';
  let avatarBg = '#FEF3C7';

  if (
    tt === 'purchase_order' ||
    rt === 'purchase_order' ||
    rt === 'po' ||
    rt === 'purchase_requisition' ||
    tt.includes('purchase') ||
    rt.includes('purchase')
  ) {
    channelType = 'purchase_order';
    iconType = 'purchase_order';
    avatarBg = '#EFF6FF';
  } else if (tt === 'order_chat' || tt === 'order' || (tt === 'entity' && (rt === 'sales_order' || rt === 'order')) || rt === 'sales_order' || rt === 'order') {
    channelType = 'order';
    iconType = 'order';
    avatarBg = '#E0F2FE';
  } else if (tt === 'enquiry' || tt === 'quotation' || rt === 'enquiry' || rt === 'quotation' || rt === 'rfq') {
    channelType = 'enquiry';
    iconType = 'enquiry';
    avatarBg = '#FEF3C7';
  } else if (tt === 'dm' || tt === 'direct') {
    channelType = 'direct';
    iconType = 'direct';
    avatarBg = '#FEF3C7';
  } else if (tt === 'group') {
    channelType = 'group';
    iconType = 'group';
    avatarBg = '#F3E8FF';
  }

  const currentUser = getCurrentUser();
  const myId = currentUser.userId;
  const myName = currentUser.userName;
  const myEmail = currentUser.userEmail;

  let resolvedTitle = tkt.title;

  if (channelType === 'direct') {
    const participants: any[] = Array.isArray(tkt.participants) ? tkt.participants : [];
    const assignedStaffId = typeof tkt.staff_user_id === 'object' ? tkt.staff_user_id?.String : tkt.staff_user_id;
    const creatorId = tkt.created_by_id || tkt.created_by || (typeof tkt.caller_id === 'object' ? tkt.caller_id?.String : tkt.caller_id);
    const callerNameStr = typeof tkt.caller_name === 'object' ? tkt.caller_name?.String : tkt.caller_name;

    const isParticipantWithMe = participants.some(
      (p: any) => (p.user_id && p.user_id === myId) || (myEmail && p.user_id === myEmail)
    );
    const isAssignedToMe = Boolean(assignedStaffId && assignedStaffId === myId);
    const isCreatedByMe = Boolean(creatorId && creatorId === myId);
    const isTitledAsMe = Boolean(myName && resolvedTitle && resolvedTitle.trim().toLowerCase() === myName.trim().toLowerCase());

    const isDirectWithMe = isParticipantWithMe || isAssignedToMe || isCreatedByMe || isTitledAsMe;

    if (isDirectWithMe) {
      channelType = 'direct';
      iconType = 'direct';
      avatarBg = '#FEF3C7';

      let counterpartName = '';
      if (callerNameStr && callerNameStr.trim().toLowerCase() !== myName.trim().toLowerCase()) {
        counterpartName = callerNameStr;
      }

      if (!counterpartName && participants.length > 0) {
        const otherP = participants.find((p: any) => p.user_id !== myId && p.user_id !== myEmail);
        if (otherP) {
          const match = staffDirectoryMap.get(otherP.user_id);
          if (match) counterpartName = match;
        }
      }

      if (!counterpartName && assignedStaffId && assignedStaffId !== myId) {
        const match = staffDirectoryMap.get(assignedStaffId);
        if (match) counterpartName = match;
      }

      if (!counterpartName && creatorId && creatorId !== myId) {
        const match = staffDirectoryMap.get(creatorId);
        if (match) counterpartName = match;
      }

      if (counterpartName) {
        resolvedTitle = counterpartName;
      } else if (isTitledAsMe) {
        resolvedTitle = `${myName} (Self)`;
      }
    } else {
      channelType = 'group';
      iconType = 'group';
      avatarBg = '#F3E8FF';

      const distinctNames: string[] = [];
      participants.forEach((p: any) => {
        const pName = staffDirectoryMap.get(p.user_id) || p.user_name;
        if (pName && !distinctNames.includes(pName)) {
          distinctNames.push(pName);
        }
      });

      if (distinctNames.length === 0) {
        const cName = callerNameStr || tkt.created_by;
        const sName = assignedStaffId ? staffDirectoryMap.get(assignedStaffId) : '';
        if (cName && !distinctNames.includes(cName)) distinctNames.push(cName);
        if (sName && !distinctNames.includes(sName)) distinctNames.push(sName);
      }

      if (distinctNames.length >= 2) {
        resolvedTitle = `${distinctNames[0]} & ${distinctNames[1]}`;
      } else if (distinctNames.length === 1) {
        resolvedTitle = `${distinctNames[0]} (Self)`;
      } else if (resolvedTitle) {
        resolvedTitle = `${resolvedTitle}`;
      } else {
        resolvedTitle = 'Direct Conversation';
      }
    }
  }

  const title = resolvedTitle || (
    channelType === 'order' ? `Order #${tkt.reference_id || tkt.entity_id || ''}` :
    channelType === 'enquiry' ? `Enquiry • ${customerName}` :
    channelType === 'purchase_order' ? `PO #${tkt.reference_id || tkt.entity_id || ''}` :
    `Support • ${customerName}`
  );

  const activityTs = tkt.last_message_at || tkt.updated_at || tkt.created_at;
  const lastActivityTime = activityTs ? new Date(activityTs).getTime() : 0;
  const unreadCount = tkt.unread_count || tkt.unreadCount || 0;
  const rawSnippet = tkt.last_message_snippet || tkt.last_message || tkt.description;
  const snippet = typeof rawSnippet === 'string'
    ? rawSnippet
    : (typeof rawSnippet === 'object' && rawSnippet?.content ? String(rawSnippet.content) : '');

  const rawId = tkt.id || tkt.ID || '';
  const formattedId = rawId;

  return {
    id: formattedId,
    type: channelType,
    iconType: iconType,
    ticketType: tkt.ticket_type || tkt.type,
    referenceType: tkt.reference_type || tkt.entity_type,
    queryTypeId: tkt.query_type_id,
    title: title,
    subtitle: snippet || (
      (channelType === 'direct' || tkt.type === 'direct' || tkt.channel === 'internal')
        ? `Status: ${status}`
        : `${customerName} • Status: ${status}`
    ),
    timestamp: formatWhatsAppTime(activityTs),
    lastActivityTime,
    unreadCount,
    avatarText: channelType === 'direct'
      ? (title || 'DM').slice(0, 2).toUpperCase()
      : channelType === 'order'
      ? '📦'
      : channelType === 'purchase_order'
      ? 'PO'
      : channelType === 'enquiry'
      ? 'EN'
      : channelType === 'group'
      ? ((typeof tkt.query === 'object' ? tkt.query?.String : tkt.query) || '👥')
      : 'SP',
    avatarBg: (channelType === 'group' && (typeof tkt.subquery === 'object' ? tkt.subquery?.String : tkt.subquery))
      ? (typeof tkt.subquery === 'object' ? tkt.subquery?.String : tkt.subquery)
      : avatarBg,
    status: status,
    isRead: unreadCount === 0,
    businessCode: tkt.business_code || tkt.businessCode || tkt.branch_code,
    assignedStaffId: (typeof tkt.staff_user_id === 'object' ? tkt.staff_user_id?.String : tkt.staff_user_id) || tkt.assigned_staff_id,
    assignedTeamId: (typeof tkt.staff_team_id === 'object' ? tkt.staff_team_id?.String : tkt.staff_team_id) || tkt.assigned_team_id,
    callerName: typeof tkt.caller_name === 'object' ? tkt.caller_name?.String : tkt.caller_name,
    callerPhone: typeof tkt.caller_phone === 'object' ? tkt.caller_phone?.String : tkt.caller_phone,
    callerEmail: typeof tkt.caller_email === 'object' ? tkt.caller_email?.String : tkt.caller_email,
    callerDesignation: typeof tkt.caller_designation === 'object' ? tkt.caller_designation?.String : tkt.caller_designation,
    callerDepartment: typeof tkt.caller_department === 'object' ? tkt.caller_department?.String : tkt.caller_department,
  };
};

export const mapCachedToChannelItem = (c: any): ChannelItem => {
  const activityTs = c.updated_at || c.last_message_time || c.created_at;
  const lastActivityTime = c.lastActivityTime || (activityTs ? new Date(activityTs).getTime() : 0);
  const unreadCount = c.unreadCount || c.unread_count || 0;
  const isGroup = c.type === 'group' || c.ticket_type === 'group' || c.raw?.type === 'group' || c.raw?.ticket_type === 'group';
  const rawQuery = c.query ?? c.raw?.query;
  const rawSubquery = c.subquery ?? c.raw?.subquery;
  const groupIcon = (typeof rawQuery === 'object' ? rawQuery?.String : rawQuery) || (isGroup ? c.avatarText : undefined);
  const groupBg = (typeof rawSubquery === 'object' ? rawSubquery?.String : rawSubquery) || (isGroup ? c.avatarBg : undefined);

  return {
    id: c.id,
    type: c.type || (isGroup ? 'group' : c.ticket_type === 'order_chat' ? 'order' : 'support'),
    iconType: c.iconType || (isGroup ? 'group' : c.ticket_type === 'order_chat' ? 'order' : 'support'),
    ticketType: c.ticket_type || c.ticketType,
    referenceType: c.reference_type || c.referenceType,
    queryTypeId: c.query_type_id || c.queryTypeId,
    title: c.title || c.name || 'Chat',
    subtitle: (typeof c.subtitle === 'string'
      ? c.subtitle
      : (typeof c.subtitle === 'object' && c.subtitle?.content ? String(c.subtitle.content) : '')) ||
      (typeof c.last_message === 'string' ? c.last_message : '') ||
      (typeof c.description === 'string' ? c.description : '') ||
      '',
    timestamp: formatWhatsAppTime(c.timestamp || activityTs),
    lastActivityTime,
    unreadCount,
    avatarText: groupIcon || c.avatarText || (c.title || 'TC').slice(0, 2).toUpperCase(),
    avatarBg: groupBg || c.avatarBg || '#DCFCE7',
    status: c.status || 'open',
    isRead: unreadCount === 0,
    businessCode: c.businessCode || c.business_code,
    assignedStaffId: c.assignedStaffId || c.staff_user_id,
    assignedTeamId: c.assignedTeamId || c.staff_team_id,
    callerName: c.callerName || c.caller_name,
    callerPhone: c.callerPhone || c.caller_phone,
    callerEmail: c.callerEmail || c.caller_email,
    callerDesignation: c.callerDesignation || c.caller_designation,
    callerDepartment: c.callerDepartment || c.caller_department,
  };
};
