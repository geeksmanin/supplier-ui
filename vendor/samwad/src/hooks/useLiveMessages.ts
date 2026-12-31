import { useState, useEffect } from 'react';
import { subscribeToSamwadDB, getCachedMessages, SamwadMessageItem } from '../store/samwadStore';
import { isMessageFromSelf, preloadMediaBatch, preloadMediaUrl } from '@geeksman/core-ui';

/**
 * useLiveMessages (Samwad UI Dedicated Hook)
 *
 * Subscribes to Samwad IndexedDB MESSAGE_INSERTED events for a specific threadId.
 * Returns an append-only messages array that updates in real-time as new messages
 * are written to IDB (by notification listeners or user actions).
 *
 * No HTTP calls. Works offline. Deduplicates by message id.
 */
export function useLiveMessages(threadId: string | null) {
  const [messages, setMessages] = useState<SamwadMessageItem[]>([]);

  // Load initial messages from IDB cache on mount / thread change
  useEffect(() => {
    setMessages([]);

    if (!threadId) {
      return;
    }

    let isCancelled = false;
    const cleanId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');

    getCachedMessages(cleanId)
      .then((cached) => {
        if (!isCancelled && cached && cached.length > 0) {
          setMessages(cached);
          const mediaUrls = cached
            .map((m: any) => (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl)
            .filter(Boolean);
          if (mediaUrls.length > 0) {
            preloadMediaBatch(mediaUrls);
          }
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [threadId]);

  // Subscribe to live MESSAGE_INSERTED events from Samwad IDB mutation bus
  useEffect(() => {
    if (!threadId) return;

    const cleanTargetId = threadId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');

    const unsubscribe = subscribeToSamwadDB((event) => {
      if (event.type === 'MESSAGE_DELETED') {
        const deletedId = event.entityId;
        if (deletedId) {
          setMessages((prev) => prev.filter((m) => String(m.id) !== String(deletedId)));
        }
        return;
      }
      if (event.type === 'MESSAGES_CLEARED') {
        const clearedId = event.entityId;
        if (!clearedId || clearedId === cleanTargetId) {
          setMessages([]);
        }
        return;
      }
      if (event.type === 'MESSAGE_UPDATED') {
        const updated = event.data;
        if (!updated) return;
        if (Array.isArray(updated)) {
          setMessages((prev) => {
            const map = new Map(updated.map((u: any) => [String(u.id), u]));
            return prev.map((m) => {
              const u = map.get(String(m.id));
              if (!u) return m;
              return {
                ...m,
                ...u,
                is_discarded: u.is_discarded !== undefined ? u.is_discarded : m.is_discarded,
                metadata: {
                  ...(m.metadata || {}),
                  ...(u.metadata || {}),
                  ...(u.is_discarded !== undefined ? { is_discarded: u.is_discarded } : {}),
                  ...(u.discarded_by ? { discarded_by: u.discarded_by } : {}),
                },
              };
            });
          });
        } else if (updated.id) {
          setMessages((prev) =>
            prev.map((m) => {
              if (String(m.id) !== String(updated.id)) return m;
              return {
                ...m,
                ...updated,
                is_discarded: updated.is_discarded !== undefined ? updated.is_discarded : m.is_discarded,
                metadata: {
                  ...(m.metadata || {}),
                  ...(updated.metadata || {}),
                  ...(updated.is_discarded !== undefined ? { is_discarded: updated.is_discarded } : {}),
                  ...(updated.discarded_by ? { discarded_by: updated.discarded_by } : {}),
                },
              };
            })
          );
        }
        return;
      }
      if (event.type !== 'MESSAGE_INSERTED') return;
      const msg = event.data as SamwadMessageItem;
      if (!msg) return;

      const convId = String(msg.conversation_id || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
      if (convId !== cleanTargetId) return;

      const newMedia = (typeof msg.media_url === 'object' ? msg.media_url?.String : msg.media_url) || msg.mediaUrl;
      if (newMedia) {
        preloadMediaUrl(newMedia).catch(() => {});
      }

      setMessages((prev) => {
        if (prev.some((m) => m.id === msg.id)) return prev; // deduplicate by id
        // If incoming msg is confirmed, purge any matching optimistic temp- message
        const isMsgTemp = String(msg.id).startsWith('temp-');
        const cleanPrev = isMsgTemp
          ? prev
          : prev.filter((m) => {
              if (String(m.id).startsWith('temp-')) {
                const sameContent = (m.content || '').trim() === (msg.content || '').trim();
                const sameSender = (m.sender_id || m.senderId) === (msg.sender_id || msg.senderId);
                if (sameContent && (sameSender || !m.sender_id)) return false;
              }
              return true;
            });
        return [...cleanPrev, msg];
      });
    });

    return unsubscribe;
  }, [threadId]);

  // Helper: robust check whether message is from current user
  const isOwnMessage = (msg: SamwadMessageItem | any) => isMessageFromSelf(msg);

  return { messages, isOwnMessage, setMessages };
}
