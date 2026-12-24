import {
  saveStreamEvents,
  saveChatMessage,
  deleteChatMessage,
  upsertCachedConversation,
  getWatermark,
  saveWatermark,
  markStreamEventsRead,
  broadcastEvent,
  ReadReceiptBatcher,
} from '@geeksman/core-ui';
import { Notification } from './types';
import { matchesEntityOrThread, parseMetadataSafe } from './notificationHelpers';

export const extractReadStateChangeIds = (payload: any, fallbackEventId?: string): string[] => {
  const readMeta = parseMetadataSafe(payload?.metadata);
  if (Array.isArray(readMeta?.ids)) {
    return readMeta.ids.map((id: any) => String(id)).filter(Boolean);
  }
  if (Array.isArray(payload?.ids)) {
    return payload.ids.map((id: any) => String(id)).filter(Boolean);
  }
  const single = payload?.id || fallbackEventId;
  return single ? [String(single)] : [];
};

export const buildNotificationStreamUrl = async (params: {
  baseUrl?: string;
  userId?: string;
  tenantCode?: string;
  tokenVal: string;
  lastEventId?: string;
}): Promise<string> => {
  let cleanBaseUrl = (params.baseUrl || '').replace(/\/$/, '');
  if (cleanBaseUrl && !cleanBaseUrl.endsWith('/api/v1') && !cleanBaseUrl.includes('/api/')) {
    cleanBaseUrl = `${cleanBaseUrl}/api/v1`;
  }
  let streamUrl = cleanBaseUrl.endsWith('/notification')
    ? `${cleanBaseUrl}/stream?userId=${encodeURIComponent(params.userId || '')}`
    : `${cleanBaseUrl}/notification/stream?userId=${encodeURIComponent(params.userId || '')}`;
  if (params.tenantCode) streamUrl += `&tenant_code=${encodeURIComponent(params.tenantCode)}`;
  if (params.tokenVal) streamUrl += `&token=${encodeURIComponent(params.tokenVal)}`;

  try {
    const watermark =
      params.tenantCode && params.userId
        ? await Promise.race([
            getWatermark(params.tenantCode, params.userId).catch(() => 0),
            new Promise<number>((resolve) => setTimeout(() => resolve(0), 1500)),
          ])
        : 0;
    if (watermark > 0) {
      streamUrl += `&since_seq=${watermark}`;
    } else if (params.lastEventId) {
      streamUrl += `&lastEventId=${params.lastEventId}`;
    }
  } catch {
    if (params.lastEventId) {
      streamUrl += `&lastEventId=${params.lastEventId}`;
    }
  }
  return streamUrl;
};

export const handleSilentSyncEnvelope = (
  envelope: any,
  tenantCode?: string,
  userId?: string
): void => {
  const syncNotif = envelope.payload || { type: 'silent_sync', link: envelope.link };
  window.dispatchEvent(new CustomEvent('notification_received', { detail: syncNotif }));

  const meta = parseMetadataSafe(syncNotif.metadata);
  const mod = meta?.module || 'samwad';
  const msgBody =
    meta?.content || meta?.message || meta?.text || meta?.body || syncNotif.message || syncNotif.body || '';
  const syncAction = String(meta?.action || meta?.event_action || '').toLowerCase();
  const syncEventType = String(meta?.event_type || meta?.canonical_event || syncNotif.type || '').toLowerCase();

  const isDeleteSync =
    syncAction === 'message_deleted' ||
    syncEventType === 'samwad_message_deleted' ||
    syncEventType === 'samwad.message_deleted' ||
    syncEventType === 'samwad.message.deleted' ||
    syncEventType === 'message_deleted';

  const isNonMessageSync =
    isDeleteSync ||
    syncAction === 'messages_cleared' ||
    syncEventType === 'samwad.messages_cleared' ||
    syncEventType === 'messages_cleared' ||
    syncAction === 'thread_created' ||
    syncAction === 'thread_updated' ||
    syncAction === 'thread_deleted' ||
    syncEventType === 'samwad.thread_created' ||
    syncEventType === 'samwad.thread.created' ||
    syncEventType === 'samwad.thread_updated' ||
    syncEventType === 'samwad.thread.updated' ||
    syncEventType === 'samwad.thread_deleted' ||
    syncEventType === 'samwad.thread.deleted' ||
    syncEventType === 'thread_updated' ||
    syncEventType === 'thread_deleted';

  if (tenantCode && userId) {
    saveStreamEvents([
      {
        id: syncNotif.id || `sync-${Date.now()}`,
        seq: Date.now(),
        tenant_code: tenantCode,
        user_id: userId,
        module: mod,
        type: 'silent_sync',
        title: syncNotif.title || '',
        message: msgBody,
        link: syncNotif.link,
        metadata: syncNotif.metadata,
        is_read: true,
        created_at: syncNotif.created_at || new Date().toISOString(),
      },
    ]).catch(() => {});
  }

  const convId = meta?.conversation_id || meta?.thread_id;
  if (isDeleteSync) {
    const deletedMsgId = meta?.message_id || meta?.id;
    if (deletedMsgId) {
      deleteChatMessage(String(deletedMsgId)).catch(() => {});
      broadcastEvent('MESSAGE_DELETED', {
        tenant_code: tenantCode,
        user_id: userId,
        payload: { id: String(deletedMsgId), message_id: String(deletedMsgId), conversation_id: convId },
      });
    }
  } else if (
    !isNonMessageSync &&
    convId &&
    (msgBody || meta?.media_url || meta?.photos?.length || meta?.voucher_number || meta?.operation)
  ) {
    const senderId = meta?.created_by?.id || meta?.sender_id || 'unknown';
    const senderName = meta?.created_by?.name || meta?.sender_name || 'User';
    const msgId = meta?.id || meta?.message_id || syncNotif.id || `sync-${Date.now()}`;

    saveChatMessage({
      id: msgId,
      conversation_id: convId,
      sender_id: senderId,
      sender_name: senderName,
      content: msgBody,
      images: meta?.images,
      attachments: meta?.attachments,
      status: 'sent',
      timestamp: syncNotif.created_at || new Date().toISOString(),
      metadata: meta,
    }).catch(() => {});

    broadcastEvent('MESSAGE_STATUS_CHANGED', {
      payload: { message_id: msgId, conversation_id: convId, status: 'sent' },
    });
  }

  broadcastEvent('EVENT_APPENDED', {
    tenant_code: tenantCode,
    user_id: userId,
    payload: {
      id: syncNotif.id || `sync-${Date.now()}`,
      seq: 0,
      module: mod,
      type: meta?.type || 'silent_sync',
      title: syncNotif.title || '',
      message: msgBody,
      link: syncNotif.link,
      metadata: syncNotif.metadata,
      is_read: true,
      created_at: syncNotif.created_at || new Date().toISOString(),
    },
  });
};

export const processStandardNotificationPayload = (params: {
  notif: Notification;
  envelope: any;
  lastEventId?: string;
  tenantCode?: string;
  userId?: string;
  readBatcher: ReadReceiptBatcher;
}): void => {
  const { notif, envelope, lastEventId, tenantCode, userId, readBatcher } = params;
  const parsedMeta = parseMetadataSafe(notif.metadata);
  if (parsedMeta?.entity_name) notif.entity_name = parsedMeta.entity_name;
  if (parsedMeta?.entity_id) notif.entity_id = parsedMeta.entity_id;

  window.dispatchEvent(new CustomEvent('notification_received', { detail: notif }));

  const activeTargets = [
    (window as any).activeChatId,
    (window as any).activeCleanChatId,
    (window as any).activeThreadId,
    (window as any).activeTicketId,
    (window as any).activeConversationId,
    (window as any).activeReferenceId,
  ].filter(Boolean);

  if (activeTargets.some((target) => matchesEntityOrThread(notif, String(target)))) {
    notif.is_read = true;
    markStreamEventsRead([notif.id]).catch(() => {});
    readBatcher.enqueue({ ids: [notif.id] });
  }

  const eventSeq = Number(envelope?.seq || envelope?.payload?.seq || lastEventId || 0);
  if (eventSeq > 0 && tenantCode && userId) {
    saveWatermark(tenantCode, userId, eventSeq).catch(() => {});
  }

  const moduleName: string = parsedMeta?.module || '';
  if (!tenantCode || !userId) return;

  saveStreamEvents([
    {
      id: notif.id,
      seq: eventSeq || Date.now(),
      tenant_code: tenantCode,
      user_id: userId,
      module: moduleName,
      type: notif.type || 'notification',
      title: notif.title,
      message: notif.message || notif.body || '',
      link: notif.link,
      metadata: notif.metadata,
      is_read: Boolean(notif.is_read),
      created_at: notif.created_at || new Date().toISOString(),
    },
  ])
    .then(() => {
      broadcastEvent('EVENT_APPENDED', {
        tenant_code: tenantCode,
        user_id: userId,
        payload: {
          id: notif.id,
          seq: eventSeq || 0,
          module: moduleName,
          type: notif.type || 'notification',
          title: notif.title,
          message: notif.message || notif.body || '',
          link: notif.link,
          metadata: notif.metadata,
          is_read: Boolean(notif.is_read),
          created_at: notif.created_at || new Date().toISOString(),
        },
      });
    })
    .catch(() => {});

  if (parsedMeta?.ticket?.id) {
    upsertCachedConversation(parsedMeta.ticket).catch(() => {});
    broadcastEvent('CONVERSATION_MUTATION', { payload: { type: 'UPSERT', ticket: parsedMeta.ticket } });
  }

  const convId = parsedMeta?.conversation_id || parsedMeta?.thread_id;
  const msgContent = parsedMeta?.content || parsedMeta?.message || parsedMeta?.text;
  const notifType = String(notif.type || parsedMeta?.type || parsedMeta?.event_type || '').toLowerCase();
  const isExplicitChat =
    [
      'chat_message',
      'thread_message',
      'mention',
      'samwad_message',
      'samwad_mention',
      'samwad_silent_sync',
      'stock_voucher',
    ].includes(notifType) ||
    Boolean(parsedMeta?.is_chat_message) ||
    Boolean(parsedMeta?.voucher_number) ||
    Boolean(parsedMeta?.operation);

  if (convId && msgContent && isExplicitChat) {
    const senderId = parsedMeta?.created_by?.id || parsedMeta?.sender_id || 'unknown';
    const senderName = parsedMeta?.created_by?.name || parsedMeta?.sender_name || 'User';
    const msgId = parsedMeta?.id || parsedMeta?.message_id || notif.id;
    saveChatMessage({
      id: msgId,
      conversation_id: convId,
      sender_id: senderId,
      sender_name: senderName,
      content: msgContent,
      images: parsedMeta?.images,
      attachments: parsedMeta?.attachments,
      status: 'sent',
      timestamp: notif.created_at || new Date().toISOString(),
      metadata: parsedMeta,
    }).catch(() => {});
    broadcastEvent('MESSAGE_STATUS_CHANGED', {
      payload: { conversationId: convId, message: { id: msgId, content: msgContent } },
    });
  }
};
