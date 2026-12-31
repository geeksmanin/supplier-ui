import { useEffect, useRef } from 'react';
import { registerNotificationConsumer } from '@geeksman/core-ui';
import {
  subscribeToSamwadDB,
  upsertCachedThread,
  deleteCachedThread,
  deleteCachedMessagesForThread,
} from '../store/samwadStore';
import { ChannelItem } from './Home.mobile';
import { mapTicketToChannelItem } from './homeChannelMappers';
import { formatWhatsAppTime } from '../utils/formatTime';
import { parseSamwadNotificationEvent, stripKnownChannelPrefix } from '../utils/samwadEventParser';

export interface UseHomeRealtimeEventsProps {
  setChannels: React.Dispatch<React.SetStateAction<ChannelItem[]>>;
  fetchThreadDetail: (threadId: string) => Promise<any>;
  readChannelIdsRef: React.MutableRefObject<Set<string>>;
}

function findChannelIndex(channels: ChannelItem[], rawTargetId: string): number {
  const cleanTarget = stripKnownChannelPrefix(rawTargetId);
  return channels.findIndex((c) => {
    const cleanCh = stripKnownChannelPrefix(c.id);
    return c.id === rawTargetId || (cleanTarget !== '' && cleanCh === cleanTarget);
  });
}

export function useHomeRealtimeEvents({
  setChannels,
  fetchThreadDetail,
  readChannelIdsRef,
}: UseHomeRealtimeEventsProps) {
  const reloadTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    const handleChannelRead = (e: Event) => {
      const detail = (e as CustomEvent<{ channelId?: string; cleanId?: string }>).detail;
      const rawId = detail?.channelId || detail?.cleanId;
      if (!rawId) return;
      const cleanTarget = stripKnownChannelPrefix(detail?.cleanId || rawId);
      readChannelIdsRef.current.add(rawId);
      if (cleanTarget) readChannelIdsRef.current.add(cleanTarget);

      setChannels((prev) =>
        prev.map((ch) => {
          const cleanCh = stripKnownChannelPrefix(ch.id);
          if (ch.id === rawId || (cleanTarget && cleanCh === cleanTarget)) {
            return { ...ch, unreadCount: 0, isRead: true };
          }
          return ch;
        })
      );
    };
    window.addEventListener('samwad_channel_read', handleChannelRead);
    return () => window.removeEventListener('samwad_channel_read', handleChannelRead);
  }, [setChannels, readChannelIdsRef]);

  useEffect(() => {
    const handleSamwadEvent = (ev: any) => {
      if (!ev) return;
      if ((ev.module || '').toLowerCase() !== 'samwad') return;

      const parsed = parseSamwadNotificationEvent(ev);
      const { entity, action, meta, threadId, cleanThreadId } = parsed;
      const rawConvId = threadId;
      if (!rawConvId && !cleanThreadId) return;

      const lookupId = rawConvId || cleanThreadId;

      if (action === 'read') {
        if (cleanThreadId) readChannelIdsRef.current.add(cleanThreadId);
        if (rawConvId) readChannelIdsRef.current.add(rawConvId);
        setChannels((prev) =>
          prev.map((ch) =>
            stripKnownChannelPrefix(ch.id) === cleanThreadId ? { ...ch, unreadCount: 0, isRead: true } : ch
          )
        );
        return;
      }

      if (action === 'clear') {
        setChannels((prev) => {
          const idx = findChannelIndex(prev, lookupId);
          if (idx < 0) return prev;
          const next = [...prev];
          next[idx] = { ...prev[idx], subtitle: '' };
          return next;
        });
        return;
      }

      if (entity === 'thread') {
        if (action === 'delete') {
          setChannels((prev) => prev.filter((c) => stripKnownChannelPrefix(c.id) !== cleanThreadId));
          if (rawConvId) deleteCachedThread(rawConvId).catch(() => {});
          if (cleanThreadId) {
            deleteCachedThread(cleanThreadId).catch(() => {});
            deleteCachedMessagesForThread(cleanThreadId).catch(() => {});
          }
          return;
        }

        if (action === 'update') {
          setChannels((prev) => {
            const idx = findChannelIndex(prev, lookupId);
            if (idx < 0) return prev;
            const current = prev[idx];
            const isGroup = current.type === 'group' || current.iconType === 'group';
            const nextAvatarText = isGroup && meta?.query !== undefined ? (meta.query || '👥') : current.avatarText;
            const nextAvatarBg = isGroup && meta?.subquery !== undefined ? (meta.subquery || current.avatarBg) : current.avatarBg;
            const updatedChannel: ChannelItem = {
              ...current,
              title: meta?.title || current.title,
              avatarText: nextAvatarText,
              avatarBg: nextAvatarBg,
            };
            upsertCachedThread(
              {
                ...updatedChannel,
                query: meta?.query !== undefined ? meta.query : (current as any).query,
                subquery: meta?.subquery !== undefined ? meta.subquery : (current as any).subquery,
              } as any,
              false
            ).catch(() => {});
            const next = [...prev];
            next[idx] = updatedChannel;
            return next;
          });
          return;
        }

        if (action === 'create') {
          fetchThreadDetail(cleanThreadId || lookupId)
            .then((tkt) => {
              if (!tkt) return;
              const mapped = mapTicketToChannelItem(tkt);
              setChannels((latest) => {
                if (findChannelIndex(latest, mapped.id || lookupId) >= 0) return latest;
                const activeChat = stripKnownChannelPrefix((window as any).activeChatId);
                const isActive = Boolean(activeChat && activeChat === cleanThreadId);
                const newCh = { ...mapped, unreadCount: isActive ? 0 : (mapped.unreadCount || 0), isRead: isActive };
                upsertCachedThread(newCh as any, false).catch(() => {});
                return [newCh, ...latest];
              });
            })
            .catch(() => {});
          return;
        }
      }

      if (entity === 'thread_message' && action === 'delete') {
        const nextSnippet = typeof meta?.last_message_snippet === 'string' ? meta.last_message_snippet : undefined;
        const nextAt = meta?.last_message_at;
        setChannels((prev) => {
          const idx = findChannelIndex(prev, lookupId);
          if (idx < 0) return prev;
          const current = prev[idx];
          const updatedChannel: ChannelItem = {
            ...current,
            subtitle: nextSnippet !== undefined ? nextSnippet : current.subtitle,
            timestamp: nextAt ? formatWhatsAppTime(nextAt) : current.timestamp,
          };
          upsertCachedThread(updatedChannel as any, false).catch(() => {});
          const next = [...prev];
          next[idx] = updatedChannel;
          return next;
        });
        return;
      }

      if (entity === 'thread_message' && action === 'update') {
        const nextSnippet = meta?.is_discarded
          ? '🚫 This message was deleted'
          : typeof meta?.last_message_snippet === 'string'
            ? meta.last_message_snippet
            : undefined;
        setChannels((prev) => {
          const idx = findChannelIndex(prev, lookupId);
          if (idx < 0) return prev;
          const current = prev[idx];
          const updatedChannel: ChannelItem = {
            ...current,
            subtitle: nextSnippet !== undefined ? nextSnippet : current.subtitle,
          };
          upsertCachedThread(updatedChannel as any, false).catch(() => {});
          const next = [...prev];
          next[idx] = updatedChannel;
          return next;
        });
        return;
      }

      const rawText = meta?.content || (typeof meta?.message === 'string' ? meta?.message : meta?.message?.content) || meta?.text || '';
      const stringText = typeof rawText === 'string' ? rawText : '';
      const messageBody = stringText
        ? (meta?.media_url && !stringText.startsWith('📷') ? `📷 ${stringText}` : stringText)
        : (meta?.body || (meta?.media_url ? '📷 Photo' : '') || '');
      const createdTime = meta?.created_at || ev.created_at || new Date().toISOString();
      const activeChat = stripKnownChannelPrefix((window as any).activeChatId);
      const isActive = Boolean(activeChat && activeChat === cleanThreadId);

      setChannels((prev) => {
        const idx = findChannelIndex(prev, lookupId);
        if (idx >= 0) {
          const current = prev[idx];
          const updatedChannel: ChannelItem = {
            ...current,
            subtitle: messageBody || current.subtitle,
            timestamp: formatWhatsAppTime(createdTime),
            lastActivityTime: Date.now(),
            unreadCount: isActive ? 0 : (current.unreadCount || 0) + 1,
            isRead: isActive,
          };
          upsertCachedThread({
            ...updatedChannel,
            query: meta?.query !== undefined ? meta.query : (current as any).query,
            subquery: meta?.subquery !== undefined ? meta.subquery : (current as any).subquery,
          } as any, false).catch(() => {});
          const next = [...prev];
          next.splice(idx, 1);
          return [updatedChannel, ...next];
        }

        fetchThreadDetail(cleanThreadId || lookupId).then((tkt) => {
          if (tkt) {
            const mapped = mapTicketToChannelItem(tkt);
            setChannels((latest) => {
              if (findChannelIndex(latest, mapped.id || lookupId) >= 0) return latest;
              const newCh = { ...mapped, unreadCount: isActive ? 0 : 1, isRead: isActive };
              upsertCachedThread(newCh as any, false).catch(() => {});
              return [newCh, ...latest];
            });
          }
        }).catch(() => {});
        return prev;
      });
    };

    const unsubBroadcast = registerNotificationConsumer('samwad', handleSamwadEvent);

    const unsubscribeIDB = subscribeToSamwadDB((event) => {
      if (event.type === 'MESSAGE_INSERTED' && event.data) {
        const msg = event.data;
        if (!msg.conversation_id) return;
        setChannels((prev) => {
          const idx = findChannelIndex(prev, msg.conversation_id);
          if (idx < 0) return prev;
          const current = prev[idx];
          const activeChat = stripKnownChannelPrefix((window as any).activeChatId);
          const isActive = Boolean(activeChat && activeChat === stripKnownChannelPrefix(msg.conversation_id));
          const formattedSubtitle = msg.content
            ? (msg.media_url && !String(msg.content).startsWith('📷') ? `📷 ${msg.content}` : msg.content)
            : (msg.media_url ? '📷 Photo' : current.subtitle);
          const updatedChannel: ChannelItem = {
            ...current,
            subtitle: formattedSubtitle,
            timestamp: formatWhatsAppTime(msg.created_at || Date.now()),
            lastActivityTime: Date.now(),
            unreadCount: isActive ? 0 : (current.unreadCount || 0),
            isRead: isActive,
          };
          upsertCachedThread(updatedChannel as any, false).catch(() => {});
          const next = [...prev];
          next.splice(idx, 1);
          return [updatedChannel, ...next];
        });
      }
    });

    return () => {
      unsubBroadcast();
      unsubscribeIDB();
      if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current);
    };
  }, [setChannels, fetchThreadDetail, readChannelIdsRef]);
}
