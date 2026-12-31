export type SamwadEventEntity = 'thread' | 'thread_message' | 'ticket' | 'unknown';
export type SamwadEventAction = 'create' | 'update' | 'delete' | 'clear' | 'read' | 'unknown';

export interface ParsedSamwadEvent {
  entity: SamwadEventEntity;
  action: SamwadEventAction;
  canonicalEvent: string;
  rawEventType: string;
  threadId: string;
  cleanThreadId: string;
  messageId: string;
  meta: any;
  isNonMessageLifecycle: boolean;
}

const KNOWN_PREFIX_RE = /^(tkt|ord|po|room|ticket|thr)-/;

export function stripKnownChannelPrefix(id: string | undefined | null): string {
  return String(id || '').trim().replace(KNOWN_PREFIX_RE, '');
}

export function parseEventMetadata(raw: any): any {
  if (!raw) return {};
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return {};
    }
  }
  return typeof raw === 'object' ? raw : {};
}

/**
 * Normalizes canonical `samwad.{thread,message}.{created,updated,deleted}` events
 * alongside legacy aliases (`action`, `event_type`, `ev.type`).
 */
export function parseSamwadNotificationEvent(ev: any): ParsedSamwadEvent {
  const meta = parseEventMetadata(ev?.metadata);
  const rawAction = String(meta?.action || '').toLowerCase();
  const rawEventAction = String(meta?.event_action || '').toLowerCase();
  const canonicalEvent = String(meta?.canonical_event || '').toLowerCase();
  const rawType = String(meta?.event_type || ev?.type || '').toLowerCase();

  const linkTail = typeof ev?.link === 'string' && ev.link ? ev.link.split('/').pop() || '' : '';
  const rawThreadId = String(
    meta?.thread_id || meta?.conversation_id || (meta?.entity === 'thread' ? meta?.entity_id : '') || linkTail || ''
  );
  const cleanThreadId = stripKnownChannelPrefix(rawThreadId);
  const messageId = String(meta?.message_id || meta?.message?.id || (meta?.entity !== 'thread' ? meta?.id : '') || '');

  // Resolve standardized entity + action first
  const metaEntity = String(meta?.entity || meta?.entity_name || '').toLowerCase();
  let entity: SamwadEventEntity =
    metaEntity === 'thread' || metaEntity === 'thread_message' || metaEntity === 'ticket' ? metaEntity : 'unknown';
  let action: SamwadEventAction =
    rawEventAction === 'create' || rawEventAction === 'update' || rawEventAction === 'delete'
      ? rawEventAction
      : rawEventAction === 'status_updated'
        ? 'update'
        : 'unknown';

  const combined = `${canonicalEvent}|${rawType}|${rawAction}`;

  if (entity === 'unknown' || action === 'unknown') {
    if (
      canonicalEvent === 'samwad.message.deleted' ||
      rawAction === 'message_deleted' ||
      rawType === 'samwad_message_deleted' ||
      rawType === 'samwad.message_deleted' ||
      rawType === 'message_deleted'
    ) {
      entity = 'thread_message';
      action = 'delete';
    } else if (
      canonicalEvent === 'samwad.message.updated' ||
      rawAction === 'message_updated' ||
      rawType === 'samwad_message_updated' ||
      rawType === 'samwad.message_updated' ||
      rawType === 'message_updated'
    ) {
      entity = 'thread_message';
      action = 'update';
    } else if (
      canonicalEvent === 'samwad.message.created' ||
      rawAction === 'message_created' ||
      rawType === 'samwad_message' ||
      rawType === 'samwad_mention' ||
      rawType === 'samwad_silent_sync' ||
      rawType === 'chat_message' ||
      rawType === 'thread_message' ||
      rawType === 'stock_voucher'
    ) {
      entity = 'thread_message';
      action = 'create';
    } else if (
      canonicalEvent === 'samwad.thread.deleted' ||
      rawAction === 'thread_deleted' ||
      rawType === 'samwad_thread_deleted' ||
      rawType === 'samwad.thread_deleted' ||
      rawType === 'thread_deleted'
    ) {
      entity = 'thread';
      action = 'delete';
    } else if (
      canonicalEvent === 'samwad.thread.created' ||
      rawAction === 'thread_created' ||
      rawType === 'samwad_thread_created' ||
      rawType === 'samwad.thread_created' ||
      rawType === 'thread_created'
    ) {
      entity = 'thread';
      action = 'create';
    } else if (
      canonicalEvent === 'samwad.thread.updated' ||
      rawAction === 'thread_updated' ||
      rawAction === 'thread_settings_updated' ||
      rawType === 'samwad_thread_updated' ||
      rawType === 'samwad.thread_updated' ||
      rawType === 'thread_updated' ||
      rawType === 'thread.settings_updated' ||
      rawType === 'samwad_thread_settings_updated'
    ) {
      entity = 'thread';
      action = 'update';
    } else if (
      rawAction === 'messages_cleared' ||
      rawType === 'samwad.messages_cleared' ||
      rawType === 'messages_cleared'
    ) {
      entity = 'thread_message';
      action = 'clear';
    } else if (
      rawAction === 'thread_read' ||
      rawType === 'samwad_thread_read' ||
      rawType === 'samwad.thread_read'
    ) {
      entity = 'thread';
      action = 'read';
    } else if (
      combined.includes('participant_added') ||
      rawType === 'team_participant'
    ) {
      entity = 'thread';
      action = 'update';
    }
  }

  const isNonMessageLifecycle =
    action === 'delete' ||
    action === 'clear' ||
    action === 'read' ||
    entity === 'thread' ||
    (entity === 'thread_message' && action === 'update');

  return {
    entity,
    action,
    canonicalEvent,
    rawEventType: rawType,
    threadId: rawThreadId,
    cleanThreadId,
    messageId,
    meta,
    isNonMessageLifecycle,
  };
}
