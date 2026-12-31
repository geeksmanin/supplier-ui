import { useState, useCallback, useEffect } from 'react';
import { useSamwadApi } from './useSamwadApi';

export interface UseSamwadWidgetProps {
  isOpen: boolean;
  entityType?: string;
  entityId?: string;
  organisationId?: string;
  organisationType?: string;
  title?: string;
  mode?: 'panel' | 'popup' | 'full';
}

export function useSamwadWidget({
  isOpen,
  entityType,
  entityId,
  organisationId,
  organisationType,
  title,
  mode,
}: UseSamwadWidgetProps) {
  const [threadId, setThreadId] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const { createThread, resolveThreadByEntity, fetchThreadMessages, sendThreadMessage } = useSamwadApi();

  const loadMessages = useCallback(async (tId: string) => {
    try {
      const rawMsgs = await fetchThreadMessages(tId, { limit: 50 });
      if (Array.isArray(rawMsgs)) {
        setMessages(
          rawMsgs.map((m: any) => ({
            id: m.id || m.ID,
            sender_name: m.sender_name || 'Support Staff',
            sender_type: m.sender_type || 'staff',
            body: m.body || m.content || '',
            created_at: m.created_at || new Date().toISOString(),
            is_self: m.sender_type === organisationType || m.is_self,
          }))
        );
      }
    } catch (err) {
      console.warn('Failed to load messages in widget:', err);
    }
  }, [fetchThreadMessages, organisationType]);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    const initThread = async () => {
      setLoading(true);
      try {
        if (entityType && entityId) {
          const threadObj = await resolveThreadByEntity(entityType, entityId);
          if (threadObj?.id) {
            if (isMounted) {
              setThreadId(threadObj.id);
              loadMessages(threadObj.id);
            }
            return;
          }
        }

        const data = await createThread({
          type: entityType === 'sales_order' || entityType === 'purchase_order' ? 'entity' : 'ticket',
          entity_type: entityType !== 'general' ? entityType : undefined,
          entity_id: entityId,
          organisation_id: organisationId,
          organisation_type: organisationType,
          title: title || 'Support Discussion',
          visibility: 'shared',
        }).catch(() => null);

        if (data?.id && isMounted) {
          setThreadId(data.id);
          loadMessages(data.id);
        }
      } catch (err) {
        console.warn('SamwadWidget thread initialization warning:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initThread();
    return () => { isMounted = false; };
  }, [isOpen, entityType, entityId, organisationId, organisationType, title, mode, createThread, resolveThreadByEntity, loadMessages]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim() || !threadId || sending) return;
    setSending(true);
    try {
      const data = await sendThreadMessage(threadId, {
        type: 'text',
        body: content.trim(),
      });
      if (data) {
        setMessages((prev) => [
          ...prev,
          {
            id: data.id,
            sender_name: 'You',
            sender_type: organisationType || 'customer',
            body: content.trim(),
            created_at: new Date().toISOString(),
            is_self: true,
          },
        ]);
      }
    } catch (e) {
      console.warn('Failed to send message:', e);
    } finally {
      setSending(false);
    }
  }, [threadId, sending, organisationType, sendThreadMessage]);

  return {
    threadId,
    messages,
    loading,
    sending,
    sendMessage,
    loadMessages,
  };
}
