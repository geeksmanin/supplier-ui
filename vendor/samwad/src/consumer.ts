import {
  insertCachedMessage,
  upsertCachedMessage,
  toggleCachedMessageDiscard,
  deleteCachedMessagesForThread,
  deleteCachedMessage,
  deleteCachedThread,
  upsertCachedThread,
  sanitizeTimestamp,
} from './store/samwadStore';
import { parseSamwadNotificationEvent } from './utils/samwadEventParser';

/**
 * Ingests incoming notification events (SSE / EventStream / WebSocket / CustomEvent)
 * into the local samwad_db / SamwadThreadsStore so threads and agent rooms update live.
 */
export function handleSamwadNotificationEvent(ev: any): void {
  if (!ev) return;
  const parsed = parseSamwadNotificationEvent(ev);
  const { entity, action, meta, cleanThreadId, threadId, messageId, rawEventType, isNonMessageLifecycle } = parsed;

  if (
    meta?.action === 'thread_permission_changed' ||
    rawEventType === 'thread.permission_changed' ||
    rawEventType === 'samwad_thread_permission_changed' ||
    rawEventType === 'thread_permission_changed'
  ) {
    if (cleanThreadId && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('samwad_thread_permission_changed', {
          detail: {
            threadId: cleanThreadId,
            entity_type: meta?.entity_type,
            ticket_type: meta?.ticket_type,
            thread_type: meta?.thread_type || meta?.type,
            business_code: meta?.business_code,
            permissions: meta?.permissions || meta,
          },
        })
      );
    }
    return;
  }

  if (
    meta?.action === 'thread_settings_updated' ||
    rawEventType === 'thread.settings_updated' ||
    rawEventType === 'samwad_thread_settings_updated'
  ) {
    if (cleanThreadId && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('samwad_thread_settings_updated', {
          detail: { threadId: cleanThreadId, settings: meta?.settings || meta },
        })
      );
    }
    return;
  }

  if (action === 'read') {
    if (threadId && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('samwad_channel_read', { detail: { channelId: threadId, cleanId: cleanThreadId } })
      );
    }
    return;
  }

  if (action === 'clear') {
    if (threadId) {
      deleteCachedMessagesForThread(threadId).catch(() => {});
    }
    return;
  }

  if (entity === 'ticket') {
    const ticketId = String(meta?.ticket_id || meta?.entity_id || '').trim();
    if (ticketId && typeof window !== 'undefined') {
      const eventName = action === 'create' ? 'samwad_thread_created' : 'samwad_thread_updated';
      window.dispatchEvent(
        new CustomEvent(eventName, {
          detail: {
            threadId: ticketId,
            ticketId,
            title: meta?.title,
            status: meta?.status,
            entity_type: meta?.ticket_type === 'task' ? 'task' : 'ticket',
            ticket_type: meta?.ticket_type,
            action,
          },
        })
      );
    }
    return;
  }

  if (entity === 'thread') {
    if (action === 'delete') {
      if (threadId) deleteCachedThread(threadId).catch(() => {});
      if (cleanThreadId && cleanThreadId !== threadId) deleteCachedThread(cleanThreadId).catch(() => {});
      if (cleanThreadId) deleteCachedMessagesForThread(cleanThreadId).catch(() => {});
      if (cleanThreadId && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('samwad_thread_deleted', {
            detail: {
              threadId: cleanThreadId,
              rawThreadId: threadId,
              entity_type: meta?.entity_type,
              ticket_type: meta?.ticket_type,
              thread_type: meta?.thread_type || meta?.type,
              business_code: meta?.business_code,
            },
          })
        );
      }
      return;
    }
    if (action === 'create' || action === 'update') {
      if (cleanThreadId && meta?.title) {
        const ts = meta.updated_at || meta.created_at || new Date().toISOString();
        upsertCachedThread(
          {
            id: threadId || `thr-${cleanThreadId}`,
            title: meta.title,
            subtitle: meta.last_message_snippet || meta.description || '',
            timestamp: ts,
            lastActivityTime: sanitizeTimestamp(ts),
            type: meta.type || meta.thread_type,
            entityType: meta.entity_type,
            ticketType: meta.ticket_type,
            businessCode: meta.business_code,
            query: meta.query,
            subquery: meta.subquery,
          } as any,
          true
        ).catch(() => {});
      }
      if (cleanThreadId && typeof window !== 'undefined') {
        const eventName = action === 'create' ? 'samwad_thread_created' : 'samwad_thread_updated';
        window.dispatchEvent(
          new CustomEvent(eventName, {
            detail: {
              threadId: cleanThreadId,
              rawThreadId: threadId,
              title: meta?.title,
              description: meta?.description,
              entity_type: meta?.entity_type,
              ticket_type: meta?.ticket_type,
              thread_type: meta?.thread_type || meta?.type,
              business_code: meta?.business_code,
              query: meta?.query,
              subquery: meta?.subquery,
            },
          })
        );
      }
    }
    return;
  }

  if (entity === 'thread_message' && action === 'delete') {
    const targetMsgId = messageId || meta?.id || ev.id;
    if (targetMsgId) {
      deleteCachedMessage(String(targetMsgId)).catch(() => {});
    }
    if (cleanThreadId && typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('samwad_message_deleted', {
          detail: {
            threadId: cleanThreadId,
            messageId: targetMsgId ? String(targetMsgId) : undefined,
            entity_type: meta?.entity_type,
            ticket_type: meta?.ticket_type,
            thread_type: meta?.thread_type || meta?.type,
          },
        })
      );
    }
    return;
  }

  if (entity === 'thread_message' && action === 'update') {
    if (cleanThreadId && messageId) {
      if (meta?.message && typeof meta.message === 'object') {
        upsertCachedMessage({
          id: String(messageId),
          conversation_id: cleanThreadId,
          content: meta.message.content || meta.message.text,
          sender_id: meta.message.sender_id,
          sender_name: meta.message.sender_name,
          is_discarded: meta.message.is_discarded,
          created_at: meta.message.created_at,
          metadata: meta.message.metadata || meta,
        });
      } else if (meta?.is_discarded !== undefined) {
        toggleCachedMessageDiscard(
          String(messageId),
          Boolean(meta.is_discarded),
          meta.discarded_by || meta.sender_name
        );
      } else {
        upsertCachedMessage({
          id: String(messageId),
          conversation_id: cleanThreadId,
          content: meta?.content || meta?.text,
          metadata: meta,
        });
      }
      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('samwad_message_updated', {
            detail: {
              threadId: cleanThreadId,
              messageId: String(messageId),
              content: meta?.message?.content || meta?.message?.text || meta?.content || meta?.text,
              entity_type: meta?.entity_type,
              ticket_type: meta?.ticket_type,
              thread_type: meta?.thread_type || meta?.type,
            },
          })
        );
      }
    }
    return;
  }

  if (isNonMessageLifecycle) {
    return;
  }

  const conversationId = threadId;
  const rawMessage = meta?.content || (typeof meta?.message === 'string' ? meta?.message : meta?.message?.content) || meta?.text;
  const messageBody = typeof rawMessage === 'string'
    ? rawMessage
    : (meta?.media_url ? '📷 Photo' : (meta?.body || ev.message || ''));
  const resolvedMessageId = messageId || meta?.id || ev.id;

  if (!conversationId || (!messageBody && !meta?.media_url) || !resolvedMessageId) return;

  const cleanConvId = cleanThreadId;

  const rawPhotos = meta?.photos || meta?.metadata?.photos;
  let photoList: string[] = [];
  if (Array.isArray(rawPhotos)) {
    photoList = rawPhotos.filter(Boolean);
  } else if (typeof rawPhotos === 'string' && rawPhotos.trim()) {
    try {
      const parsed = JSON.parse(rawPhotos);
      if (Array.isArray(parsed)) photoList = parsed.filter(Boolean);
      else photoList = [rawPhotos.trim()];
    } catch {
      photoList = [rawPhotos.trim()];
    }
  }
  const primaryMedia = meta?.media_url || (photoList.length > 0 ? photoList[0] : undefined);

  const rawBalancePhotos = meta?.balance_photos || meta?.metadata?.balance_photos || (meta as any)?.balance_stock_proof;
  let balancePhotoList: string[] = [];
  if (Array.isArray(rawBalancePhotos)) {
    balancePhotoList = rawBalancePhotos.filter(Boolean);
  } else if (typeof rawBalancePhotos === 'string' && rawBalancePhotos.trim()) {
    try {
      const parsed = JSON.parse(rawBalancePhotos);
      if (Array.isArray(parsed)) balancePhotoList = parsed.filter(Boolean);
      else balancePhotoList = [rawBalancePhotos.trim()];
    } catch {
      balancePhotoList = [rawBalancePhotos.trim()];
    }
  }

  const contentStr = String(messageBody || '');
  const balMatch = contentStr ? contentStr.match(/•\s*\*Running Balance\*:\s*([0-9.,]+)/i) : null;
  const refMatch = contentStr ? contentStr.match(/•\s*\*Ref\*:\s*([^\n\r]+)/i) : null;
  const narrMatch = contentStr ? contentStr.match(/_[“"]([^”"]+)[”"]_/) : null;
  const itemMatch = contentStr ? contentStr.match(/(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+[A-Za-z0-9_\-\(\)\* ]+?\s+of\s+([^\n\r(]+?)(?:\s*\(Batch:|\s*\n|$)/i) : null;
  const qtyMatch = contentStr ? contentStr.match(/(?:Added|Deducted|Transferred)\s*([+\-]?\d+(?:\.\d+)?)/i) : null;
  const unitMatch = contentStr ? contentStr.match(/(?:Added|Deducted|Transferred)\s*[+\-]?\d+(?:\.\d+)?\s+([A-Za-z0-9_\-\(\)\* ]+?)(?:\s+of|\s+from|\s+to|\n|$)/i) : null;

  insertCachedMessage({
    id: resolvedMessageId,
    conversation_id: cleanConvId,
    sender_id: meta?.sender_id || '',
    sender_name: meta?.sender_name || 'Colleague',
    content: contentStr,
    media_url: primaryMedia,
    media_type: meta?.media_type,
    metadata: meta?.metadata || meta,
    photos: photoList,
    balance_photos: balancePhotoList,
    voucher_number: meta?.voucher_number || meta?.metadata?.voucher_number,
    operation: meta?.operation || meta?.metadata?.operation,
    variant_id: meta?.variant_id || meta?.metadata?.variant_id,
    item_name: meta?.item_name || meta?.metadata?.item_name || (itemMatch ? itemMatch[1].trim() : undefined),
    sku_code: meta?.sku_code || meta?.metadata?.sku_code,
    quantity: meta?.quantity ?? meta?.metadata?.quantity ?? (qtyMatch ? Math.abs(parseFloat(qtyMatch[1])) : undefined),
    unit_name: meta?.unit_name || meta?.metadata?.unit_name || meta?.unit || meta?.metadata?.unit || (unitMatch ? unitMatch[1].trim() : undefined),
    batch_code: meta?.batch_code || meta?.metadata?.batch_code,
    running_balance: meta?.running_balance ?? meta?.metadata?.running_balance ?? (balMatch ? parseFloat(balMatch[1].replace(/,/g, '')) : undefined),
    reference_number: meta?.reference_number || meta?.metadata?.reference_number || meta?.reference || meta?.metadata?.reference || (refMatch ? refMatch[1].replace(/[`*]/g, '').trim() : undefined),
    narration: meta?.narration || meta?.metadata?.narration || (narrMatch ? narrMatch[1].trim() : undefined),
    location_id: meta?.location_id || meta?.metadata?.location_id,
    location_name: meta?.location_name || meta?.metadata?.location_name,
    destination_location_id: meta?.destination_location_id || meta?.metadata?.destination_location_id,
    destination_location_name: meta?.destination_location_name || meta?.metadata?.destination_location_name,
    created_at: meta?.created_at || ev.created_at || new Date().toISOString(),
    status: 'sent',
    type: (meta?.type === 'stock_voucher' || ev.type === 'stock_voucher' || meta?.voucher_number || meta?.metadata?.voucher_number || meta?.operation || meta?.metadata?.operation) ? 'stock_voucher' : (meta?.type || 'text'),
    parent_comment_id: meta?.parent_comment_id,
    reply_to_id: meta?.reply_to_id,
    reply_to: meta?.reply_to,
  }, true).catch(() => { });
  if (cleanConvId && typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('samwad_message_created', {
        detail: {
          threadId: cleanConvId,
          messageId: String(resolvedMessageId),
          content: contentStr,
          sender_id: meta?.sender_id || '',
          sender_name: meta?.sender_name || '',
          created_at: meta?.created_at || ev.created_at || new Date().toISOString(),
          media_url: primaryMedia,
          media_type: meta?.media_type,
          reply_to_id: meta?.reply_to_id,
          metadata: meta?.metadata || meta,
          entity_type: meta?.entity_type,
          ticket_type: meta?.ticket_type,
          thread_type: meta?.thread_type || meta?.type,
        },
      })
    );
  }
}

if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('message', (event: MessageEvent) => {
    if (event.data?.type === 'SAMWAD_PUSH_SYNC' && event.data?.data) {
      handleSamwadNotificationEvent(event.data.data);
    }
  });
}

