import { useCallback, useMemo, useState } from 'react';
import { useToast } from '@geeksman/core-ui';
import { WhatsAppMessageProps } from '@geeksman/comments';
import { requestSamwadThreads, postThreadMessage } from './useSamwadApi';

export interface ForwardTargetChannel {
  id: string;
  title: string;
  isGroup: boolean;
  subtitle?: string;
}

export function useForwardMessage(currentChannelId: string) {
  const { showToast } = useToast();
  const [forwardingMessage, setForwardingMessage] = useState<WhatsAppMessageProps | null>(null);
  const [channels, setChannels] = useState<ForwardTargetChannel[]>([]);
  const [loadingChannels, setLoadingChannels] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const openForwardModal = useCallback(async (msg: WhatsAppMessageProps) => {
    setForwardingMessage(msg);
    setSearchQuery('');
    setSelectedIds([]);
    setLoadingChannels(true);
    try {
      const res = await requestSamwadThreads();
      const raw = res.data?.data || res.data?.items || res.data?.threads || res.data || [];
      const list: any[] = Array.isArray(raw) ? raw : [];
      const cleanCurrent = String(currentChannelId || '').trim();
      const mapped: ForwardTargetChannel[] = list
        .map((item) => ({
          id: String(item.id || item.thread_id || ''),
          title: String(item.title || item.name || 'Untitled Chat'),
          isGroup: Boolean(item.is_group || item.type === 'group'),
          subtitle: item.description || (item.is_group ? 'Group' : 'Direct Chat'),
        }))
        .filter((ch) => ch.id && ch.id !== cleanCurrent);
      setChannels(mapped);
    } catch (err) {
      console.error('Failed to load channels for forwarding:', err);
      showToast('Failed to load chats', 'error');
      setChannels([]);
    } finally {
      setLoadingChannels(false);
    }
  }, [currentChannelId, showToast]);

  const closeForwardModal = useCallback(() => {
    setForwardingMessage(null);
    setSelectedIds([]);
    setSearchQuery('');
  }, []);

  const toggleChannel = useCallback((id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const filteredChannels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return channels;
    return channels.filter(
      (ch) =>
        ch.title.toLowerCase().includes(q) ||
        (ch.subtitle && ch.subtitle.toLowerCase().includes(q))
    );
  }, [channels, searchQuery]);

  const confirmForward = useCallback(async () => {
    if (!forwardingMessage || selectedIds.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const now = Date.now();
      const nowIso = new Date(now).toISOString();
      await Promise.all(
        selectedIds.map((targetId, idx) =>
          postThreadMessage(targetId, {
            content: forwardingMessage.content || '',
            media_url: forwardingMessage.mediaUrl || undefined,
            media_type: forwardingMessage.mediaType || undefined,
            photos: forwardingMessage.photos && forwardingMessage.photos.length > 0 ? forwardingMessage.photos : undefined,
            metadata: {
              ...(forwardingMessage.metadata || {}),
              forwarded: true,
              forwarded_from_channel_id: currentChannelId,
            },
            client_msg_id: `fwd-${now}-${idx}`,
            created_at: nowIso,
          })
        )
      );
      showToast(
        `Forwarded to ${selectedIds.length} ${selectedIds.length === 1 ? 'chat' : 'chats'}`,
        'success'
      );
      closeForwardModal();
    } catch (err) {
      console.error('Failed to forward message:', err);
      showToast('Failed to forward message', 'error');
    } finally {
      setSubmitting(false);
    }
  }, [forwardingMessage, selectedIds, submitting, currentChannelId, showToast, closeForwardModal]);

  return {
    forwardingMessage,
    channels: filteredChannels,
    loadingChannels,
    submitting,
    searchQuery,
    setSearchQuery,
    selectedIds,
    openForwardModal,
    closeForwardModal,
    toggleChannel,
    confirmForward,
  };
}
