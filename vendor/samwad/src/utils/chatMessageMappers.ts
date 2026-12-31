import { isMessageFromSelf, getCurrentUser, formatTime } from '@geeksman/core-ui';
import { WhatsAppMessageProps, OrderLineItem, GroupMemberItem } from '@geeksman/comments';
import { resolveSenderName, resolveReplyTo } from './senderUtils';

export function hasUserPermission(permission: string): boolean {
  try {
    const raw = localStorage.getItem('user_permissions');
    if (!raw) return true;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return true;
    return list.includes(permission) || list.includes('*') || list.includes('admin');
  } catch {
    return true;
  }
}

export type MappedChatMessage = WhatsAppMessageProps & { _createdAt?: number; clientMsgId?: string };

export function mapRawMessageToProps(
  m: any,
  cleanId: string,
  idx: number = 0,
  lookupParent?: (parentId: string) => any
): MappedChatMessage {
  const msgPhotos = m.photos || m.metadata?.photos || m.metadata?.balance_photos;
  const createdRaw = m.created_at || m.CreatedAt;
  return {
    id: m.id || m.ID || m.client_msg_id || `msg-${cleanId}-${createdRaw || 'tmp'}-${idx}`,
    senderId: m.sender_id || m.senderId || m.created_by_id || 'usr-other',
    senderName: resolveSenderName(m),
    content: (typeof m.text === 'object' ? m.text?.String : m.text) || m.content || m.Content || m.message || m.Message || m.body || '',
    mediaUrl: (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl,
    mediaType: (typeof m.media_type === 'object' ? m.media_type?.String : m.media_type) || m.mediaType,
    photos: msgPhotos && msgPhotos.length > 0 ? msgPhotos : undefined,
    metadata: m.metadata || (msgPhotos ? { photos: msgPhotos, balance_photos: msgPhotos } : undefined),
    timestamp: createdRaw ? formatTime(createdRaw) : '',
    isSelf: isMessageFromSelf(m),
    status: m.status || 'sent',
    isDiscarded: Boolean(m.is_discarded || m.isDiscarded || (m.metadata && (m.metadata as any).is_discarded)),
    discardedBy: m.discarded_by || m.discardedBy || (m.metadata && (m.metadata as any).discarded_by),
    discardedAt: m.discarded_at || m.discardedAt || (m.metadata && (m.metadata as any).discarded_at),
    _createdAt: createdRaw ? new Date(createdRaw).getTime() : 0,
    createdAt: createdRaw,
    created_at: createdRaw,
    replyTo: resolveReplyTo(m, lookupParent),
    replyToId: (m.reply_to_id || m.replyToId || m.parent_comment_id) ? String(m.reply_to_id || m.replyToId || m.parent_comment_id) : undefined,
    replyCount: Number(m.reply_count ?? m.replyCount ?? 0),
    clientMsgId: m.client_msg_id || m.clientMsgId,
  };
}

export function mapRawMessageToCacheRecord(m: any, cleanId: string): any {
  const msgPhotos = m.photos || m.metadata?.photos || m.metadata?.balance_photos;
  return {
    id: m.id || m.ID,
    conversation_id: cleanId,
    sender_id: m.sender_id || m.senderId || m.created_by_id,
    sender_name: m.sender_name || m.senderName || m.created_by,
    content: (typeof m.text === 'object' ? m.text?.String : m.text) || m.content || m.message || '',
    created_at: m.created_at || m.CreatedAt || new Date().toISOString(),
    media_url: (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl,
    media_type: (typeof m.media_type === 'object' ? m.media_type?.String : m.media_type) || m.mediaType,
    photos: msgPhotos && msgPhotos.length > 0 ? msgPhotos : undefined,
    status: 'sent',
    is_discarded: Boolean(m.is_discarded || m.isDiscarded || (m.metadata && (m.metadata as any).is_discarded)),
    discarded_by: m.discarded_by || m.discardedBy || (m.metadata && (m.metadata as any).discarded_by),
    discarded_at: m.discarded_at || m.discardedAt || (m.metadata && (m.metadata as any).discarded_at),
    metadata:
      m.metadata ||
      (msgPhotos
        ? { photos: msgPhotos, balance_photos: msgPhotos }
        : m.is_discarded !== undefined
          ? { is_discarded: m.is_discarded, discarded_by: m.discarded_by, discarded_at: m.discarded_at }
          : undefined),
    reply_to: m.reply_to || m.replyTo,
    reply_to_id: m.reply_to_id || m.replyToId,
    reply_count: Number(m.reply_count ?? m.replyCount ?? 0),
    client_msg_id: m.client_msg_id || m.clientMsgId,
  };
}

export function mergeAndDeduplicateMessages(
  httpMessages: MappedChatMessage[],
  liveMessages: any[],
  cleanId: string
): WhatsAppMessageProps[] {
  const lookupMap = new Map<string, any>();
  for (const hm of httpMessages) {
    if (hm && hm.id) lookupMap.set(String(hm.id), hm);
  }
  for (const lm of liveMessages) {
    if (lm && lm.id) lookupMap.set(String(lm.id), lm);
  }

  const liveAsProp: MappedChatMessage[] = liveMessages.map((m, idx) =>
    mapRawMessageToProps(m, cleanId, idx, (pId) => lookupMap.get(String(pId)))
  );

  const map = new Map<string, MappedChatMessage>();
  for (const m of httpMessages) {
    map.set(m.id, m);
  }
  for (const m of liveAsProp) {
    if (m.id && String(m.id).startsWith('temp-')) continue;
    const existing = map.get(m.id);
    if (!existing) {
      map.set(m.id, m);
    } else {
      map.set(m.id, {
        ...existing,
        ...m,
        metadata: {
          ...((existing as any).metadata || {}),
          ...((m as any).metadata || {}),
        },
      });
    }
  }

  const all = Array.from(map.values());
  const confirmedSignatures = new Set<string>();
  const confirmedClientMsgIds = new Set<string>();
  for (const m of all) {
    if (!String(m.id).startsWith('temp-')) {
      confirmedSignatures.add(`${m.senderId || ''}_${(m.content || '').trim()}_${m.mediaUrl || ''}`);
      if (m.clientMsgId) {
        confirmedClientMsgIds.add(String(m.clientMsgId));
      }
    }
  }

  const deduped: MappedChatMessage[] = [];
  const seenNearbySignatures = new Set<string>();

  for (const m of all) {
    const isTemp = String(m.id).startsWith('temp-');
    const sigKey = `${m.senderId || ''}_${(m.content || '').trim()}_${m.mediaUrl || ''}`;

    if (isTemp && (confirmedClientMsgIds.has(String(m.id)) || confirmedSignatures.has(sigKey))) {
      continue;
    }

    const timeBucket = Math.floor((m._createdAt || 0) / 3000);
    const fullSig = `${sigKey}_${timeBucket}`;
    if (seenNearbySignatures.has(fullSig)) {
      continue;
    }
    seenNearbySignatures.add(fullSig);
    deduped.push(m);
  }

  deduped.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
  return deduped;
}

export async function enrichChatMembers(
  rawMembers: any[],
  staffList: any[],
  fetchUserDirectory: () => Promise<any>,
  staffDirectoryMap?: Map<string, string>
): Promise<GroupMemberItem[]> {
  let directoryUsers: any[] = staffList || [];
  if (!directoryUsers || directoryUsers.length === 0) {
    try {
      const users = await fetchUserDirectory();
      directoryUsers = Array.isArray(users) ? users : [];
    } catch {
      directoryUsers = [];
    }
  }

  const currentSessionUser = getCurrentUser();
  const currId = currentSessionUser.userId;

  return rawMembers.map((m: any) => {
    const uId = m.user_id || m.id || m.ID;
    const matchingUser: any = directoryUsers.find((u: any) => (u.id || u.ID) === uId);
    const fallbackName = uId === currId ? currentSessionUser.userName || 'You' : 'Staff Member';
    const name = matchingUser?.name || staffDirectoryMap?.get(uId) || m.user_name || m.name || fallbackName;
    const role = matchingUser?.role || matchingUser?.roles?.[0]?.name || m.role || 'Staff Member';
    const branch = matchingUser?.branch || matchingUser?.branch_code || matchingUser?.branch?.name || '';
    return {
      id: uId,
      name,
      role,
      branch,
      avatarText: String(name).slice(0, 2).toUpperCase(),
      avatarBg: '#DCFCE7',
      isAdmin: m.role === 'admin' || Boolean(m.is_admin),
      isSelf: uId === currId,
      statusText: role,
    };
  });
}

export function buildOrderLineItems(rawLines: any[]): OrderLineItem[] {
  if (!Array.isArray(rawLines)) return [];
  return rawLines.map((it: any, idx: number) => ({
    id: String(it.id || it.ID || it.line_no || `item-${idx}`),
    productName: it.product_name_snapshot || it.product_name || it.name || it.product?.name || `Line Item #${idx + 1}`,
    sku: it.sku || it.product?.sku || (it.product_id ? String(it.product_id) : ''),
    orderedQty: Number(it.quantity || it.ordered_qty || 1),
    packedQty: Number(it.packed_qty || 0),
    uom: it.uom || it.unit || 'units',
  }));
}
