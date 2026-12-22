import { useState, useEffect } from 'react';
import { subscribeToDB, getCachedMessages, DBMessage } from '../utils/conversationStore';
import { isMessageFromSelf } from '@geeksman/core-ui';

const MESSAGES_DB = 'GeeksmanErpLocalStore';

/**
 * useLiveMessages
 *
 * Subscribes to IndexedDB MESSAGE_INSERTED events for a specific conversationId.
 * Returns an append-only messages array that updates in real-time as new messages
 * are written to IDB (by App.tsx via registerListener → insertCachedMessage).
 *
 * No HTTP calls. Works offline. Deduplicates by message id.
 *
 * @param conversationId - raw conversation/ticket UUID (or prefixed tkt-/ord-/po-/room-)
 */
export function useLiveMessages(conversationId: string | null) {
  const [messages, setMessages] = useState<DBMessage[]>([]);

  // Load initial messages from IDB cache on mount / conversation change
  useEffect(() => {
    // Immediately clear previous messages to prevent lingering chat screens
    setMessages([]);

    if (!conversationId) {
      return;
    }

    let isCancelled = false;
    const cleanId = conversationId.replace(/^(tkt|ord|po|room|ticket)-/, '');

    getCachedMessages(cleanId, MESSAGES_DB)
      .then((cached) => {
        if (!isCancelled && cached && cached.length > 0) {
          setMessages(cached);
        } else if (!isCancelled && cleanId !== conversationId) {
          // Fallback to query with full prefixed ID if stored with prefix
          getCachedMessages(conversationId, MESSAGES_DB).then((rawCached) => {
            if (!isCancelled && rawCached && rawCached.length > 0) {
              setMessages(rawCached);
            }
          }).catch(() => {});
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [conversationId]);

  // Subscribe to live MESSAGE_INSERTED events from IDB mutation bus
  useEffect(() => {
    if (!conversationId) return;

    const cleanTargetId = conversationId.replace(/^(tkt|ord|po|room|ticket)-/, '');

    const unsubscribe = subscribeToDB(MESSAGES_DB, (event) => {
      if (event.type === 'MESSAGE_DELETED') {
        const targetId = String(event.entityId || (event.data as any)?.id || '');
        if (!targetId) return;
        setMessages((prev) => prev.filter((m) => m.id !== targetId));
        return;
      }

      if (event.type === 'MESSAGE_UPDATED') {
        const msg = event.data as DBMessage;
        if (!msg) return;
        const convId = String(msg.conversation_id || '');
        const cleanConvId = convId.replace(/^(tkt|ord|po|room|ticket)-/, '');
        if (convId && cleanConvId !== cleanTargetId && convId !== conversationId) return;
        setMessages((prev) =>
          prev.map((m) => (m.id === msg.id ? { ...m, ...msg } : m))
        );
        return;
      }

      if (event.type !== 'MESSAGE_INSERTED') return;
      const msg = event.data as DBMessage;
      if (!msg) return;

      const convId = String(msg.conversation_id || '');
      const cleanConvId = convId.replace(/^(tkt|ord|po|room|ticket)-/, '');
      if (cleanConvId !== cleanTargetId && convId !== conversationId) return;

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev; // deduplicate
        return [...prev, msg];
      });
    });

    return unsubscribe;
  }, [conversationId]);

  // Helper: robust check whether message is from current user
  const isOwnMessage = (msg: DBMessage | any) => isMessageFromSelf(msg);

  return { messages, isOwnMessage, setMessages };
}

