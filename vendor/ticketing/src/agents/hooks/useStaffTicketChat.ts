import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  isMessageFromSelf,
  requestThreadMessages,
  postThreadMessage,
  formatTime,
  registerNotificationConsumer,
} from '@geeksman/core-ui';
import {
  WhatsAppMessageProps,
  useLiveMessages,
  useStaffComments,
} from '@geeksman/comments';
import { StaffTicketItem, useStaffTicketing } from './useStaffTicketing';

export interface UseStaffTicketChatProps {
  activeTicket?: StaffTicketItem | null;
  currentUserId: string;
  currentUserName: string;
  onTicketStatusChange?: (ticketId: string, status: string) => Promise<boolean>;
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export function useStaffTicketChat({
  activeTicket,
  currentUserId,
  currentUserName,
  onTicketStatusChange,
  showToast,
}: UseStaffTicketChatProps) {
  const { fetchTicketComments, postTicketComment } = useStaffComments();
  const {
    updateTicketStatus: hookUpdateTicketStatus,
    updateTicket: hookUpdateTicket,
    fetchTicketDetail: hookFetchTicketDetail,
  } = useStaffTicketing(currentUserId, false);

  const updateTicketStatus = useCallback(
    async (ticketId: string, status: string): Promise<boolean> => {
      const ok = await hookUpdateTicketStatus(ticketId, status);
      if (onTicketStatusChange) {
        try {
          await onTicketStatusChange(ticketId, status);
        } catch (_) {}
      }
      return ok;
    },
    [hookUpdateTicketStatus, onTicketStatusChange]
  );

  const [httpMessages, setHttpMessages] = useState<WhatsAppMessageProps[]>([]);
  const [detailedTicketInfo, setDetailedTicketInfo] = useState<any>(null);
  const lastSentMsgRef = useRef<{ text: string; time: number } | null>(null);

  const channelId = activeTicket
    ? (activeTicket.thread_id || (activeTicket.id.startsWith('tkt-') || activeTicket.id.startsWith('ticket-') ? activeTicket.id : `tkt-${activeTicket.id}`))
    : '';
  const cleanId = channelId ? channelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '') : '';

  // 1. Fetch detailed ticket info for caller & organization data
  useEffect(() => {
    let isCancelled = false;
    if (activeTicket?.id) {
      hookFetchTicketDetail(activeTicket.id).then((data) => {
        if (!isCancelled && data) {
          setDetailedTicketInfo(data);
        }
      });
    } else {
      setDetailedTicketInfo(null);
    }
    return () => {
      isCancelled = true;
    };
  }, [activeTicket?.id, hookFetchTicketDetail]);

  const callerInfo = useMemo(() => ({
    id: detailedTicketInfo?.caller_id,
    name: detailedTicketInfo?.caller_name || activeTicket?.customer_name,
    phone: detailedTicketInfo?.caller_phone || '',
    email: detailedTicketInfo?.caller_email || '',
    designation: detailedTicketInfo?.caller_designation || 'Primary Contact',
    department: detailedTicketInfo?.metadata?.department || '',
  }), [detailedTicketInfo, activeTicket]);

  const businessInfo = useMemo(() => ({
    id: detailedTicketInfo?.owner_id || detailedTicketInfo?.customer_id || activeTicket?.customer_id,
    legalName: detailedTicketInfo?.owner_name || activeTicket?.customer_name,
    tradeName: detailedTicketInfo?.owner_name || activeTicket?.customer_name,
    gstin: detailedTicketInfo?.metadata?.gstin || '',
    branchCode: detailedTicketInfo?.branch_code || detailedTicketInfo?.metadata?.branch_code || '',
  }), [detailedTicketInfo, activeTicket]);

  // 2. Fetch real messages from Comments API & Samwad thread
  const fetchMessages = useCallback(async () => {
    if (!activeTicket || !activeTicket.id) {
      setHttpMessages([]);
      return;
    }

    try {
      const rawMsgs: any[] = [];

      // A. Canonical Ticket Comments
      const cData = await fetchTicketComments(activeTicket.id);
      if (Array.isArray(cData)) {
        const flatten = (list: any[]) => {
          for (const item of list) {
            if (!item) continue;
            rawMsgs.push(item);
            if (item.replies && Array.isArray(item.replies)) {
              flatten(item.replies);
            }
          }
        };
        flatten(cData);
      }

      // B. If ticket is linked to a Samwad thread, also fetch thread messages
      const threadTargetId = activeTicket.thread_id || (cleanId && !cleanId.startsWith('tck-') && !cleanId.startsWith('tkt-') ? cleanId : null);
      if (threadTargetId) {
        try {
          const res = await requestThreadMessages(threadTargetId);
          const tMsgs = res.data?.data || res.data || [];
          if (Array.isArray(tMsgs)) rawMsgs.push(...tMsgs);
        } catch {}
      }

      if (rawMsgs.length > 0) {
        const seenIds = new Set<string>();
        const mapped: WhatsAppMessageProps[] = [];

        for (const m of rawMsgs) {
          const rawTs = m.created_at || m.CreatedAt;
          const mId = String(m.id || m.ID || `msg-${rawTs || mapped.length}`);
          if (seenIds.has(mId)) continue;
          seenIds.add(mId);

          const sender = typeof m.created_by === 'object' ? m.created_by : null;
          const sId = m.sender_id || m.senderId || m.created_by_id || sender?.id || 'usr-other';
          const sName =
            m.sender_name ||
            m.senderName ||
            sender?.name ||
            (typeof m.created_by === 'string' ? m.created_by : undefined) ||
            (m.sender_type === 'staff' ? 'Staff' : (activeTicket.customer_name || 'Customer'));

          const textContent =
            (typeof m.text === 'object' ? m.text?.String : m.text) ||
            m.content ||
            m.message ||
            '';

          let mediaUrl = (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl;
          if (!mediaUrl && Array.isArray(m.images) && m.images.length > 0) {
            mediaUrl = m.images[0]?.url || m.images[0];
          }

          mapped.push({
            id: mId,
            senderId: String(sId),
            senderName: String(sName),
            content: textContent,
            mediaUrl: mediaUrl ? String(mediaUrl) : undefined,
            mediaType: (typeof m.media_type === 'object' ? m.media_type?.String : m.media_type) || m.mediaType,
            timestamp: rawTs ? formatTime(rawTs) : '',
            isSelf: isMessageFromSelf(m),
            isInternal: Boolean(m.is_internal || m.isInternal || m.comment_type === 'internal'),
            status: m.status || 'read',
            _createdAt: rawTs ? new Date(rawTs).getTime() : 0,
          });
        }

        mapped.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
        setHttpMessages(mapped);
      } else {
        const seedMessages: WhatsAppMessageProps[] = [];
        if (activeTicket.description) {
          seedMessages.push({
            id: `desc-${activeTicket.id}`,
            senderId: activeTicket.customer_id || 'customer',
            senderName: activeTicket.customer_name || 'Customer',
            content: activeTicket.description,
            timestamp: activeTicket.created_at
              ? formatTime(activeTicket.created_at)
              : '00:00',
            isSelf: false,
            status: 'read',
            _createdAt: activeTicket.created_at ? new Date(activeTicket.created_at).getTime() : 0,
          });
        }
        setHttpMessages(seedMessages);
      }
    } catch (e) {
      console.warn('[useStaffTicketChat] Failed to fetch messages:', e);
    }
  }, [activeTicket, cleanId, fetchTicketComments]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Global chat refresh + real-time notification listener
  useEffect(() => {
    const handleRefresh = (e: any) => {
      const targetId = e?.detail?.ticketId;
      if (!targetId || (activeTicket && activeTicket.id === targetId)) {
        fetchMessages();
      }
    };
    const handleRealtimeEvent = (event: any) => {
      if (!activeTicket) return;
      let meta: any = event?.metadata;
      if (typeof meta === 'string') {
        try { meta = JSON.parse(meta); } catch (_) {}
      }
      const targetId = String(
        meta?.ticket_id || event?.ticket_id || meta?.entity_id || event?.entity_id || meta?.reference_id || ''
      );
      const link = typeof event?.link === 'string' ? event.link : '';
      const linkTicketId = link.match(/\/tickets\/([0-9a-f-]{8,})/i)?.[1] || '';
      const resolvedTarget = targetId || linkTicketId;
      if (
        resolvedTarget &&
        (resolvedTarget === activeTicket.id || resolvedTarget === activeTicket.thread_id || resolvedTarget === cleanId)
      ) {
        fetchMessages();
      }
    };
    const unsubConsumer = registerNotificationConsumer('*', handleRealtimeEvent);
    window.addEventListener('chat_refresh_trigger', handleRefresh);
    return () => {
      unsubConsumer();
      window.removeEventListener('chat_refresh_trigger', handleRefresh);
    };
  }, [fetchMessages, activeTicket, cleanId]);

  // Real-time live messages from IndexedDB bus
  const { messages: liveDbMessages } = useLiveMessages(cleanId || null);

  const mergedMessages = useMemo<WhatsAppMessageProps[]>(() => {
    const liveAsProp: (WhatsAppMessageProps & { _createdAt?: number })[] = liveDbMessages.map((m) => ({
      id: m.id,
      senderId: m.sender_id || 'usr-other',
      senderName: m.sender_name || 'Customer',
      content: m.content || '',
      mediaUrl: m.media_url || m.mediaUrl,
      mediaType: m.media_type || m.mediaType,
      timestamp: m.created_at ? formatTime(m.created_at) : '',
      isSelf: isMessageFromSelf(m),
      isInternal: Boolean(m.is_internal || (m as any).isInternal || (m as any).comment_type === 'internal'),
      status: (m.status as any) || 'read',
      _createdAt: m.created_at ? new Date(m.created_at).getTime() : 0,
    }));

    const map = new Map<string, WhatsAppMessageProps & { _createdAt?: number }>();
    for (const m of httpMessages) {
      map.set(m.id, m);
    }
    for (const m of liveAsProp) {
      if (m.id && String(m.id).startsWith('temp-')) continue;
      if (!map.has(m.id)) map.set(m.id, m);
    }

    const all = Array.from(map.values());
    all.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
    return all;
  }, [httpMessages, liveDbMessages]);

  // 3. Send text message
  const handleSendMessage = async (text: string, replyToMsgId?: string) => {
    const trimmed = text.trim();
    if (!trimmed || !activeTicket || !activeTicket.id) return;

    const now = Date.now();
    if (
      lastSentMsgRef.current &&
      lastSentMsgRef.current.text === trimmed &&
      now - lastSentMsgRef.current.time < 1200
    ) {
      return;
    }
    lastSentMsgRef.current = { text: trimmed, time: now };

    const replyTarget = mergedMessages.find((m) => m.id === replyToMsgId);
    const tempId = `temp-${now}`;
    const optimisticMsg: WhatsAppMessageProps & { _createdAt?: number } = {
      id: tempId,
      senderId: currentUserId,
      senderName: currentUserName,
      content: trimmed,
      timestamp: formatTime(now),
      isSelf: true,
      status: 'pending',
      _createdAt: now,
      replyTo: replyTarget
        ? {
            senderName: replyTarget.senderName,
            snippet: replyTarget.content,
            mediaUrl: replyTarget.mediaUrl,
            mediaType: replyTarget.mediaType,
          }
        : undefined,
    };

    setHttpMessages((prev) => [...prev, optimisticMsg]);

    try {
      await postTicketComment({
        ticketId: activeTicket.id,
        content: trimmed,
        parentCommentId: replyToMsgId,
      });

      const threadTargetId = activeTicket.thread_id || (cleanId && !cleanId.startsWith('tck-') && !cleanId.startsWith('tkt-') ? cleanId : null);
      if (threadTargetId) {
        try {
          await postThreadMessage(threadTargetId, {
            text: trimmed,
            content: trimmed,
            type: 'text',
            sender_type: 'staff',
            ...(replyToMsgId ? { reply_to_id: replyToMsgId } : {}),
          });
        } catch (_) {}
      }

      setHttpMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, status: 'sent' } : m))
      );

      window.dispatchEvent(
        new CustomEvent('chat_refresh_trigger', {
          detail: { ticketId: activeTicket.id },
        })
      );

      setTimeout(() => {
        fetchMessages();
      }, 400);

      if (activeTicket.status === 'open') {
        try {
          await updateTicketStatus(activeTicket.id, 'in_progress');
        } catch (_) {}
      }
    } catch (err) {
      console.error('[useStaffTicketChat] Failed to send message:', err);
      setHttpMessages((prev) => prev.filter((m) => m.id !== tempId));
    }
  };

  // 4. Send media attachment
  const handleSendMedia = async (url: string, caption?: string) => {
    if (!activeTicket || !activeTicket.id) return;
    const now = Date.now();
    const tempId = `temp-media-${now}`;
    const optimisticMsg: WhatsAppMessageProps & { _createdAt?: number } = {
      id: tempId,
      senderId: currentUserId,
      senderName: currentUserName,
      content: caption || '',
      mediaUrl: url,
      mediaType: url.match(/\.(mp4|webm|mov)$/i) ? 'video' : url.match(/\.(pdf|doc|docx|zip)$/i) ? 'document' : 'image',
      timestamp: formatTime(now),
      isSelf: true,
      status: 'pending',
      _createdAt: now,
    };

    setHttpMessages((prev) => [...prev, optimisticMsg]);

    try {
      await postTicketComment({
        ticketId: activeTicket.id,
        content: caption || 'Media attachment',
        images: [{ url, caption: caption || '' }],
      });

      const threadTargetId = activeTicket.thread_id || (cleanId && !cleanId.startsWith('tck-') && !cleanId.startsWith('tkt-') ? cleanId : null);
      if (threadTargetId) {
        try {
          await postThreadMessage(threadTargetId, {
            text: caption || 'Media attachment',
            media_url: url,
            type: 'media',
            sender_type: 'staff',
          });
        } catch (_) {}
      }

      setHttpMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, status: 'sent' } : m))
      );

      window.dispatchEvent(
        new CustomEvent('chat_refresh_trigger', {
          detail: { ticketId: activeTicket.id },
        })
      );

      setTimeout(() => {
        fetchMessages();
      }, 400);
    } catch (err) {
      console.error('[useStaffTicketChat] Failed to send media:', err);
    }
  };

  // 5. Post private internal staff note
  const handlePostInternalNote = async (noteText: string) => {
    if (!activeTicket || !noteText.trim()) return;
    const now = Date.now();
    const tempId = `internal-${now}`;
    const internalMsg: WhatsAppMessageProps & { _createdAt?: number } = {
      id: tempId,
      senderId: currentUserId,
      senderName: `${currentUserName} (Internal Note)`,
      content: noteText.trim(),
      timestamp: formatTime(now),
      isSelf: true,
      isInternal: true,
      status: 'sent',
      _createdAt: now,
    };

    setHttpMessages((prev) => [...prev, internalMsg]);

    try {
      await postTicketComment({
        ticketId: activeTicket.id,
        content: noteText.trim(),
        isInternal: true,
        commentType: 'internal',
      });

      const threadTargetId = activeTicket.thread_id || (cleanId && !cleanId.startsWith('tck-') && !cleanId.startsWith('tkt-') ? cleanId : null);
      if (threadTargetId) {
        try {
          await postThreadMessage(threadTargetId, {
            text: noteText.trim(),
            content: noteText.trim(),
            type: 'text',
            sender_type: 'staff',
            is_internal: true,
          });
        } catch (_) {}
      }

      window.dispatchEvent(
        new CustomEvent('chat_refresh_trigger', {
          detail: { ticketId: activeTicket.id },
        })
      );

      if (showToast) {
        showToast('Internal note posted', 'success');
      }
    } catch (err) {
      console.error('[useStaffTicketChat] Failed to post internal note:', err);
    }
  };

  const resolvedTicketNumber = useMemo(() => {
    const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    const rawNum = String(detailedTicketInfo?.ticket_number || activeTicket?.ticket_number || '').trim();
    if (!rawNum || rawNum === 'Support' || UUID_RE.test(rawNum)) return '';
    return rawNum;
  }, [detailedTicketInfo, activeTicket]);

  return {
    channelId,
    cleanId,
    ticketNumber: resolvedTicketNumber,
    callerInfo,
    businessInfo,
    mergedMessages,
    handleSendMessage,
    handleSendMedia,
    handlePostInternalNote,
    updateTicketStatus,
    updateTicket: hookUpdateTicket,
    fetchMessages,
  };
}

