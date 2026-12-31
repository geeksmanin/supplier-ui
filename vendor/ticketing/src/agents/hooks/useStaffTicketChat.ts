import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  isMessageFromSelf,
  formatTime,
  getThreadTransport,
} from '@geeksman/core-ui';

const requestThreadMessages = (threadId: string, params?: Record<string, any>) =>
  getThreadTransport().requestThreadMessages(threadId, params);
const postThreadMessage = (threadId: string, payload: any) =>
  getThreadTransport().postThreadMessage(threadId, payload);
import { useOrganisations } from '@geeksman/contacts';
import { useSubscription } from '@geeksman/sales';
import {
  resolveTicketPriority,
  resolveTicketCallerPhone,
  resolveTicketSubscriptionName,
  resolveTicketOrgName,
  extractStringField,
} from '../../utils/ticketMetadata';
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
  const { getOrganisationById } = useOrganisations({ autoFetch: false });
  const { getSubscriptionById } = useSubscription();
  const {
    updateTicketStatus: hookUpdateTicketStatus,
    updateTicket: hookUpdateTicket,
    fetchTicketDetail: hookFetchTicketDetail,
  } = useStaffTicketing(currentUserId, false);

  const updateTicketStatus = onTicketStatusChange || hookUpdateTicketStatus;

  const [httpMessages, setHttpMessages] = useState<WhatsAppMessageProps[]>([]);
  const [detailedTicketInfo, setDetailedTicketInfo] = useState<any>(null);
  const [resolvedOrgFallback, setResolvedOrgFallback] = useState<{
    name?: string;
    gstin?: string;
    parentOrgId?: string;
    parentOrgName?: string;
  } | null>(null);
  const [resolvedSubFallback, setResolvedSubFallback] = useState<{
    name?: string;
    license?: string;
    status?: string;
    validUntil?: string;
    resources?: any[];
  } | null>(null);
  const lastSentMsgRef = useRef<{ text: string; time: number } | null>(null);
  const activeTicketRef = useRef(activeTicket);
  activeTicketRef.current = activeTicket;

  const channelId = activeTicket
    ? (activeTicket.thread_id || (activeTicket.id.startsWith('tkt-') || activeTicket.id.startsWith('ticket-') ? activeTicket.id : `tkt-${activeTicket.id}`))
    : '';
  const cleanId = channelId ? channelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '') : '';

  // 1. Fetch detailed ticket info for caller, subscription, & organization data
  useEffect(() => {
    let isCancelled = false;
    setDetailedTicketInfo(null);
    setResolvedOrgFallback(null);
    setResolvedSubFallback(null);
    const ticketSnapshot = activeTicketRef.current;
    if (ticketSnapshot?.id) {
      hookFetchTicketDetail(ticketSnapshot.id).then((data) => {
        if (!isCancelled && data) {
          setDetailedTicketInfo(data);

          const currentTicket = activeTicketRef.current || ticketSnapshot;
          const orgName =
            resolveTicketOrgName(data) ||
            (currentTicket.organisation_name && currentTicket.organisation_name !== currentTicket.customer_name
              ? currentTicket.organisation_name
              : '');
          const parentOrgName =
            extractStringField(data.parent_organisation_name) ||
            extractStringField(currentTicket.parent_organisation_name);
          const ownerId = extractStringField(data.owner_id) || extractStringField(currentTicket.customer_id);
          if ((!orgName || !parentOrgName) && ownerId) {
            getOrganisationById(ownerId)
              .then((org) => {
                if (isCancelled || !org) return;
                const orgRaw = org as Record<string, any>;
                if (org.name || orgRaw.trade_name || orgRaw.parent_organisation_name) {
                  setResolvedOrgFallback({
                    name: String(org.name || orgRaw.trade_name || ''),
                    gstin: orgRaw.gstin || org.tax_number || orgRaw.tax_id || '',
                    parentOrgId: String(orgRaw.parent_organisation_id || orgRaw.parent_organisation?.id || ''),
                    parentOrgName: String(orgRaw.parent_organisation_name || orgRaw.parent_organisation?.name || ''),
                  });
                }
              })
              .catch(() => {});
          }

          const refType = (
            extractStringField(data.reference_type) ||
            extractStringField(data.metadata?.reference_type) ||
            extractStringField(currentTicket.reference_type)
          ).toLowerCase();
          const directSubId =
            extractStringField(data.subscription_id) ||
            extractStringField(data.metadata?.subscription_id) ||
            extractStringField(currentTicket.subscription_id);
          const subId =
            directSubId ||
            extractStringField(data.reference_id) ||
            extractStringField(data.metadata?.reference_id) ||
            extractStringField(currentTicket.reference_id);
          const existingSubName = resolveTicketSubscriptionName(data) || currentTicket.subscription_name;
          if ((refType === 'subscription' || Boolean(directSubId)) && subId) {
            getSubscriptionById(subId)
              .then((subRes) => {
                if (isCancelled) return;
                const sub = subRes?.data?.data || subRes?.data || subRes;
                if (sub) {
                  setResolvedSubFallback({
                    name: String(sub.subscription_name || sub.product_name || sub.name || existingSubName || ''),
                    license: sub.license_number || sub.license_key || '',
                    status: sub.status || '',
                    validUntil: sub.valid_until || sub.end_date || sub.expiry_date || '',
                    resources: Array.isArray(sub.resources) ? sub.resources : [],
                  });
                }
              })
              .catch(() => {});
          }
        }
      });
    }
    return () => {
      isCancelled = true;
    };
  }, [activeTicket?.id, hookFetchTicketDetail, getOrganisationById, getSubscriptionById]);

  const mergedSource = detailedTicketInfo || activeTicket || {};

  const callerInfo = useMemo(() => ({
    id: extractStringField(mergedSource?.caller_id) || undefined,
    name: extractStringField(mergedSource?.caller_name) || activeTicket?.customer_name,
    phone: resolveTicketCallerPhone(mergedSource) || activeTicket?.caller_phone || '',
    email: extractStringField(mergedSource?.caller_email) || extractStringField(mergedSource?.metadata?.caller_email) || activeTicket?.caller_email || '',
    designation: extractStringField(mergedSource?.caller_designation) || extractStringField(mergedSource?.metadata?.caller_designation) || activeTicket?.caller_designation || 'Primary Contact',
    department: extractStringField(mergedSource?.metadata?.department) || '',
  }), [mergedSource, activeTicket]);

  const resolvedOrgName =
    resolveTicketOrgName(detailedTicketInfo) ||
    resolvedOrgFallback?.name ||
    (activeTicket?.organisation_name && activeTicket.organisation_name !== activeTicket?.customer_name ? activeTicket.organisation_name : '');

  const businessInfo = useMemo(() => ({
    id: extractStringField(mergedSource?.owner_id) || extractStringField(mergedSource?.customer_id) || activeTicket?.customer_id,
    legalName: resolvedOrgName || activeTicket?.customer_name,
    tradeName: resolvedOrgName || activeTicket?.customer_name,
    gstin: extractStringField(mergedSource?.metadata?.gstin) || resolvedOrgFallback?.gstin || '',
    branchCode: extractStringField(mergedSource?.business_code) || extractStringField(mergedSource?.branch_code) || extractStringField(mergedSource?.metadata?.branch_code) || '',
    parentOrgId: extractStringField(mergedSource?.parent_organisation_id) || resolvedOrgFallback?.parentOrgId || extractStringField((activeTicket as any)?.parent_organisation_id),
    parentOrgName: extractStringField(mergedSource?.parent_organisation_name) || resolvedOrgFallback?.parentOrgName || extractStringField((activeTicket as any)?.parent_organisation_name),
  }), [mergedSource, resolvedOrgName, resolvedOrgFallback, activeTicket]);

  const subscriptionInfo = useMemo(() => {
    const name = resolveTicketSubscriptionName(detailedTicketInfo) || resolveTicketSubscriptionName(activeTicket) || resolvedSubFallback?.name || '';
    const license = extractStringField(mergedSource?.metadata?.license_number) || resolvedSubFallback?.license || '';
    const status = extractStringField(mergedSource?.metadata?.subscription_status) || resolvedSubFallback?.status || '';
    const validUntil = resolvedSubFallback?.validUntil || extractStringField(mergedSource?.metadata?.valid_until) || '';
    const resources = resolvedSubFallback?.resources;
    return name || license || (resources && resources.length > 0)
      ? { name, license, status, validUntil, resources }
      : undefined;
  }, [detailedTicketInfo, activeTicket, mergedSource, resolvedSubFallback]);

  const resolvedPriority = useMemo(
    () => resolveTicketPriority(detailedTicketInfo, activeTicket?.priority || 'medium'),
    [detailedTicketInfo, activeTicket?.priority]
  );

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

      // B. If ticket is explicitly linked to an actual Samwad thread (starts with 'thr-'), also fetch thread messages
      const threadTargetId = activeTicket.thread_id && activeTicket.thread_id.startsWith('thr-') ? activeTicket.thread_id : null;
      if (threadTargetId) {
        try {
          const res = await requestThreadMessages(threadTargetId);
          const tMsgs = res.data?.data || res.data || [];
          if (Array.isArray(tMsgs)) rawMsgs.push(...tMsgs);
        } catch {}
      }

      if (rawMsgs.length > 0) {
        const seenIds = new Set<string>();
        const seenNearbySignatures = new Set<string>();
        const mapped: WhatsAppMessageProps[] = [];

        for (const m of rawMsgs) {
          const mId = String(m.id || m.ID || `msg-${Math.random()}`);
          if (seenIds.has(mId)) continue;
          seenIds.add(mId);

          const sender = typeof m.created_by === 'object' ? m.created_by : null;
          const sId = m.sender_id || m.senderId || m.created_by_id || sender?.id || 'usr-other';
          const isSenderCustomer =
            m.sender_type === 'customer' ||
            m.sender_type === 'user' ||
            m.is_customer ||
            String(sId) === String(activeTicket.customer_id) ||
            String(sId) === String((activeTicket as any).created_by_id) ||
            String(sId) === String((activeTicket as any).created_by?.id) ||
            String(sId) === String(detailedTicketInfo?.customer_id) ||
            String(sId) === String(detailedTicketInfo?.owner_id);
          const sName =
            m.sender_name ||
            m.senderName ||
            sender?.name ||
            (typeof m.created_by === 'string' ? m.created_by : undefined) ||
            (isSenderCustomer ? (activeTicket.customer_name || 'Customer') : 'Support Coordinator');

          const textContent =
            (typeof m.text === 'object' ? m.text?.String : m.text) ||
            m.content ||
            m.message ||
            '';

          let mediaUrl = (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl;
          if (!mediaUrl && Array.isArray(m.images) && m.images.length > 0) {
            mediaUrl = m.images[0]?.url || m.images[0];
          }

          const rawTs = m.created_at || m.CreatedAt;
          const createdAtMs = rawTs ? new Date(rawTs).getTime() : 0;
          const isSelf = isMessageFromSelf(m) || String(sId) === String(currentUserId);
          const senderKey = isSelf ? 'self' : String(sId);

          // Collapse near-identical duplicate posts within a 4-second window
          const timeBucket = Math.floor(createdAtMs / 4000);
          const sig = `${senderKey}_${(textContent || '').trim()}_${mediaUrl || ''}_${timeBucket}`;
          if (seenNearbySignatures.has(sig)) continue;
          seenNearbySignatures.add(sig);

          mapped.push({
            id: mId,
            senderId: String(sId),
            senderName: String(sName),
            content: textContent,
            mediaUrl: mediaUrl ? String(mediaUrl) : undefined,
            mediaType: (typeof m.media_type === 'object' ? m.media_type?.String : m.media_type) || m.mediaType,
            timestamp: rawTs ? formatTime(rawTs) : '',
            isSelf,
            isInternal: Boolean(m.is_internal || m.isInternal || m.comment_type === 'internal'),
            status: m.status || 'read',
            _createdAt: createdAtMs,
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
  }, [activeTicket, cleanId, currentUserId, detailedTicketInfo?.customer_id, detailedTicketInfo?.owner_id, fetchTicketComments]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  // Global chat refresh listener
  useEffect(() => {
    const handleRefresh = (e: any) => {
      const targetId = e?.detail?.ticketId || e?.detail?.threadId;
      if (!targetId || (activeTicket && activeTicket.id === targetId)) {
        fetchMessages();
      }
    };
    window.addEventListener('chat_refresh_trigger', handleRefresh);
    window.addEventListener('samwad_thread_updated', handleRefresh);
    return () => {
      window.removeEventListener('chat_refresh_trigger', handleRefresh);
      window.removeEventListener('samwad_thread_updated', handleRefresh);
    };
  }, [fetchMessages, activeTicket]);

  // Real-time live messages from IndexedDB bus
  const { messages: liveDbMessages } = useLiveMessages(cleanId || null);

  const mergedMessages = useMemo<WhatsAppMessageProps[]>(() => {
    const liveAsProp: (WhatsAppMessageProps & { _createdAt?: number })[] = liveDbMessages.map((m) => {
      const isSelf = isMessageFromSelf(m) || String(m.sender_id) === String(currentUserId);
      return {
        id: m.id,
        senderId: m.sender_id || 'usr-other',
        senderName: m.sender_name || 'Customer',
        content: m.content || '',
        mediaUrl: m.media_url || m.mediaUrl,
        mediaType: m.media_type || m.mediaType,
        timestamp: m.created_at ? formatTime(m.created_at) : '',
        isSelf,
        isInternal: Boolean(m.is_internal || (m as any).isInternal || (m as any).comment_type === 'internal'),
        status: (m.status as any) || 'read',
        _createdAt: m.created_at ? new Date(m.created_at).getTime() : 0,
      };
    });

    const map = new Map<string, WhatsAppMessageProps & { _createdAt?: number }>();
    for (const m of httpMessages) {
      map.set(m.id, m);
    }
    for (const m of liveAsProp) {
      if (m.id && String(m.id).startsWith('temp-')) continue;
      if (!map.has(m.id)) map.set(m.id, m);
    }

    const all = Array.from(map.values());

    // Build confirmed signature set for any real server messages
    const confirmedSignatures = new Set<string>();
    for (const m of all) {
      if (!String(m.id).startsWith('temp-')) {
        const senderKey = isMessageFromSelf(m) || m.isSelf || String(m.senderId) === String(currentUserId) ? 'self' : (m.senderId || '');
        confirmedSignatures.add(`${senderKey}_${(m.content || '').trim()}_${m.mediaUrl || ''}`);
      }
    }

    // Deduplicate: purge matching temp- messages and near-simultaneous duplicate posts
    const deduped: (WhatsAppMessageProps & { _createdAt?: number })[] = [];
    const seenNearbySignatures = new Set<string>();

    for (const m of all) {
      const isTemp = String(m.id).startsWith('temp-');
      const senderKey = isMessageFromSelf(m) || m.isSelf || String(m.senderId) === String(currentUserId) ? 'self' : (m.senderId || '');
      const sigKey = `${senderKey}_${(m.content || '').trim()}_${m.mediaUrl || ''}`;

      // Drop optimistic temp- message if confirmed server message with same content exists
      if (isTemp && confirmedSignatures.has(sigKey)) {
        continue;
      }

      // Proximity duplicate check: 4-second bucket for duplicate identical posts
      const timeBucket = Math.floor((m._createdAt || 0) / 4000);
      const fullSig = `${sigKey}_${timeBucket}`;
      if (seenNearbySignatures.has(fullSig)) {
        continue;
      }
      seenNearbySignatures.add(fullSig);
      deduped.push(m);
    }

    deduped.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
    return deduped;
  }, [httpMessages, liveDbMessages, currentUserId]);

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
      timestamp: formatTime(new Date()),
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
      const createdComment = await postTicketComment({
        ticketId: activeTicket.id,
        content: trimmed,
        parentCommentId: replyToMsgId,
      });

      const threadTargetId = activeTicket.thread_id && activeTicket.thread_id.startsWith('thr-') ? activeTicket.thread_id : null;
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

      const serverId = createdComment?.id || tempId;
      setHttpMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, id: serverId, status: 'sent' } : m))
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
      timestamp: formatTime(new Date()),
      isSelf: true,
      status: 'pending',
      _createdAt: now,
    };

    setHttpMessages((prev) => [...prev, optimisticMsg]);

    try {
      const createdComment = await postTicketComment({
        ticketId: activeTicket.id,
        content: caption || 'Media attachment',
        images: [{ url, caption: caption || '' }],
      });

      const threadTargetId = activeTicket.thread_id && activeTicket.thread_id.startsWith('thr-') ? activeTicket.thread_id : null;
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

      const serverId = createdComment?.id || tempId;
      setHttpMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, id: serverId, status: 'sent' } : m))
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
      timestamp: formatTime(new Date()),
      isSelf: true,
      isInternal: true,
      status: 'sent',
      _createdAt: now,
    };

    setHttpMessages((prev) => [...prev, internalMsg]);

    try {
      const createdComment = await postTicketComment({
        ticketId: activeTicket.id,
        content: noteText.trim(),
        isInternal: true,
        commentType: 'internal',
      });

      const threadTargetId = activeTicket.thread_id && activeTicket.thread_id.startsWith('thr-') ? activeTicket.thread_id : null;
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

      const serverId = createdComment?.id || tempId;
      setHttpMessages((prev) =>
        prev.map((m) => (m.id === tempId ? { ...m, id: serverId, status: 'sent' } : m))
      );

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

  const visitRequired = Boolean(
    detailedTicketInfo?.visit_required ??
      detailedTicketInfo?.metadata?.visit_required ??
      activeTicket?.visit_required
  );

  const updateTicket = useCallback(
    async (ticketId: string, payload: any) => {
      const updated = await hookUpdateTicket(ticketId, payload);
      setDetailedTicketInfo((prev: any) =>
        prev ? { ...prev, ...payload, ...(updated || {}) } : updated || prev
      );
      return updated;
    },
    [hookUpdateTicket]
  );

  return {
    channelId,
    cleanId,
    ticketNumber: resolvedTicketNumber,
    visitRequired,
    resolvedPriority,
    subscriptionInfo,
    callerInfo,
    businessInfo,
    mergedMessages,
    handleSendMessage,
    handleSendMedia,
    handlePostInternalNote,
    updateTicketStatus,
    updateTicket,
    fetchMessages,
  };
}

