import { useState, useEffect, useRef, useCallback } from 'react';
import { registerNotificationConsumer } from '@geeksman/core-ui';
import {
  openConversationDB,
  saveCachedConversations,
  getCachedConversations,
  upsertCachedConversation,
  saveCachedMessages,
  getCachedMessages,
  insertCachedMessage,
  subscribeToDB,
  emitDBMutation,
  DBConversation,
  DBMessage,
  DBMutationEvent,
} from '../utils/conversationStore';

export interface ConversationHubConfig<TConversation extends DBConversation, TMessage extends DBMessage> {
  dbName: string;
  filterNotification: (event: any) => boolean;
  fetchConversations: (params?: any) => Promise<TConversation[]>;
  fetchMessages?: (conversationId: string) => Promise<TMessage[]>;
  mapEventToConversation?: (event: any) => Partial<TConversation> | null;
  mapEventToMessage?: (event: any) => TMessage | null;
  onNewMessageArrived?: (conversationId: string, message: TMessage) => void;
}

export function useConversationHub<TConversation extends DBConversation, TMessage extends DBMessage>(
  config: ConversationHubConfig<TConversation, TMessage>
) {
  const {
    dbName,
    filterNotification,
    fetchConversations,
    fetchMessages,
    mapEventToConversation,
    mapEventToMessage,
    onNewMessageArrived,
  } = config;

  const [conversations, setConversations] = useState<TConversation[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Record<string, TMessage[]>>({});
  const [loading, setLoading] = useState(true);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});

  const activeIdRef = useRef<string | null>(activeConversationId);
  activeIdRef.current = activeConversationId;

  const fetchConversationsRef = useRef(fetchConversations);
  fetchConversationsRef.current = fetchConversations;

  const fetchMessagesRef = useRef(fetchMessages);
  fetchMessagesRef.current = fetchMessages;

  // 1. Initial Load: Load from IndexedDB immediately (0ms delay)
  useEffect(() => {
    let isMounted = true;
    (async () => {
      try {
        const cached = (await getCachedConversations(dbName)) as TConversation[];
        if (isMounted && cached && cached.length > 0) {
          setConversations(cached);
          setLoading(false);

          // Compute initial unread counts
          const unreads: Record<string, number> = {};
          cached.forEach((c) => {
            if (c.unread_count && c.unread_count > 0) {
              unreads[c.id] = c.unread_count;
            }
          });
          setUnreadCounts(unreads);
        }
      } catch (err) {
        console.warn(`[useConversationHub] Failed to load cached conversations from ${dbName}:`, err);
      }

      // Perform silent background sync with backend
      refreshSilently();
    })();

    return () => {
      isMounted = false;
    };
  }, [dbName]);

  // 2. Load messages for active conversation from IndexedDB + silent network fetch
  useEffect(() => {
    if (!activeConversationId) return;

    let isMounted = true;
    (async () => {
      try {
        const cachedMsgs = (await getCachedMessages(activeConversationId, dbName)) as TMessage[];
        if (isMounted && cachedMsgs && cachedMsgs.length > 0) {
          setMessages((prev) => ({ ...prev, [activeConversationId]: cachedMsgs }));
        }
      } catch (err) {
        console.warn('[useConversationHub] Failed to load cached messages:', err);
      }

      // Fetch fresh messages from API in background if fetchMessages is provided
      if (fetchMessagesRef.current) {
        try {
          const fresh = await fetchMessagesRef.current(activeConversationId);
          if (isMounted && fresh) {
            setMessages((prev) => ({ ...prev, [activeConversationId]: fresh }));
            await saveCachedMessages(fresh as DBMessage[], dbName, false);
          }
        } catch (err) {
          // non-critical background fetch
        }
      }
    })();

    return () => {
      isMounted = false;
    };
  }, [activeConversationId, dbName]);

  // 3. Silent Background Sync: Fetches latest conversations and updates IndexedDB + state
  const refreshSilently = useCallback(async (params?: any) => {
    try {
      const fresh = await fetchConversationsRef.current(params);
      if (Array.isArray(fresh)) {
        // Save to IndexedDB
        await saveCachedConversations(fresh as DBConversation[], dbName, false);

        // In-place reconciliation with React state
        setConversations((prev) => {
          if (prev.length === 0) return fresh;

          const freshMap = new Map(fresh.map((item) => [item.id, item]));
          let hasDifferences = prev.length !== fresh.length;

          const merged = prev.map((oldItem) => {
            const updated = freshMap.get(oldItem.id);
            if (!updated) {
              hasDifferences = true;
              return oldItem;
            }
            // Check if any key attributes changed
            if (
              oldItem.status !== updated.status ||
              oldItem.payment_status !== updated.payment_status ||
              oldItem.title !== updated.title ||
              oldItem.updated_at !== updated.updated_at ||
              oldItem.last_message !== updated.last_message ||
              oldItem.unread_count !== updated.unread_count
            ) {
              hasDifferences = true;
              return { ...oldItem, ...updated };
            }
            return oldItem;
          });

          // Check for any newly added conversations
          fresh.forEach((item) => {
            if (!prev.some((p) => p.id === item.id)) {
              merged.unshift(item);
              hasDifferences = true;
            }
          });

          return hasDifferences ? merged : prev;
        });

        setLoading(false);
      }
    } catch (err) {
      console.warn(`[useConversationHub] Silent refresh failed for ${dbName}:`, err);
    } finally {
      setLoading(false);
    }
  }, [dbName]);

  // 4. Reactive IndexedDB Subscription: Update state when DB mutations occur
  useEffect(() => {
    const unsubscribe = subscribeToDB(dbName, (event: DBMutationEvent) => {
      switch (event.type) {
        case 'CONVERSATION_UPSERTED': {
          const updated = event.data as TConversation;
          if (updated && updated.id) {
            setConversations((prev) => {
              const idx = prev.findIndex((c) => c.id === updated.id);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = { ...next[idx], ...updated };
                return next;
              }
              return [updated, ...prev];
            });
          }
          break;
        }

        case 'MESSAGE_INSERTED': {
          const newMsg = event.data as TMessage;
          const convId = event.entityId || newMsg?.conversation_id;
          if (convId && newMsg) {
            setMessages((prev) => {
              const existing = prev[convId] || [];
              if (existing.some((m) => m.id === newMsg.id)) return prev;
              return { ...prev, [convId]: [...existing, newMsg] };
            });

            // If this is not the currently active conversation, increment unread count
            if (activeIdRef.current !== convId) {
              setUnreadCounts((prev) => ({
                ...prev,
                [convId]: (prev[convId] || 0) + 1,
              }));
            }

            // Bump conversation to top of list with latest snippet
            setConversations((prev) => {
              const idx = prev.findIndex((c) => c.id === convId);
              if (idx < 0) return prev;
              const target = {
                ...prev[idx],
                last_message: newMsg.content || (newMsg.images?.length ? '[Attachment]' : ''),
                last_message_time: newMsg.created_at,
                updated_at: newMsg.created_at,
              };
              const remaining = prev.filter((_, i) => i !== idx);
              return [target, ...remaining];
            });

            if (onNewMessageArrived) {
              onNewMessageArrived(convId, newMsg);
            }
          }
          break;
        }

        case 'BULK_SYNC': {
          const bulk = event.data as TConversation[];
          if (Array.isArray(bulk)) {
            setConversations(bulk);
          }
          break;
        }

        default:
          break;
      }
    });

    return () => unsubscribe();
  }, [dbName, onNewMessageArrived]);

  // 5. SSE Push Notification Listener -> Pushes directly to IndexedDB
  useEffect(() => {
    const sseHandler = async (notif: any) => {
      if (!notif) return;

      if (!filterNotification(notif)) return;

      // A. If notification maps to a new or updated message
      if (mapEventToMessage) {
        const msg = mapEventToMessage(notif);
        if (msg && msg.conversation_id) {
          await insertCachedMessage(msg as DBMessage, dbName, true);
        }
      }

      // B. If notification maps to a conversation attribute update
      if (mapEventToConversation) {
        const partialConv = mapEventToConversation(notif);
        if (partialConv && partialConv.id) {
          const existing = await getCachedConversations(dbName);
          const found = existing.find((c) => c.id === partialConv.id);
          const merged = found ? { ...found, ...partialConv } : (partialConv as DBConversation);
          await upsertCachedConversation(merged, dbName, true);
        }
      }

      // C. Trigger a silent background re-sync to guarantee all metadata is up-to-date
      refreshSilently();
    };

    return registerNotificationConsumer('*', sseHandler);
  }, [dbName, filterNotification, mapEventToMessage, mapEventToConversation, refreshSilently]);

  // 6. Action: Mark conversation as read
  const markConversationAsRead = useCallback(async (conversationId: string) => {
    setUnreadCounts((prev) => {
      if (!prev[conversationId]) return prev;
      const next = { ...prev };
      delete next[conversationId];
      return next;
    });

    try {
      const existing = await getCachedConversations(dbName);
      const found = existing.find((c) => c.id === conversationId);
      if (found && found.unread_count && found.unread_count > 0) {
        await upsertCachedConversation({ ...found, unread_count: 0 }, dbName, false);
      }
    } catch (err) {
      console.warn('[useConversationHub] Failed to mark conversation as read in DB:', err);
    }
  }, [dbName]);

  return {
    conversations,
    setConversations,
    activeConversationId,
    setActiveConversationId,
    messages,
    setMessages,
    loading,
    unreadCounts,
    refreshSilently,
    markConversationAsRead,
  };
}
