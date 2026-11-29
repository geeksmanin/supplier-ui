import React, { useState, useEffect, useRef } from 'react';
import {
  useToast,
  registerNotificationConsumer,
  useMediaUpload,
} from '@geeksman/core-ui';
import { useNotification } from '@geeksman/notification';
import {
  getCachedConversations,
  upsertCachedConversation,
  deleteCachedConversation,
  insertCachedMessage,
  subscribeToDB,
  useStaffComments,
} from '@geeksman/comments';
import { Ticket } from './components/types';
import { ticketingClient } from '../../api/ticketingClient';
import { flattenCommentsTree, formatActivityAsSystemComment } from './ticketHelpers';

export const TICKETS_DB = 'GeeksmanErpLocalStore';

export interface UseLegacyTicketChatSyncParams {
  selectedTicket: Ticket | null;
  setSelectedTicket: React.Dispatch<React.SetStateAction<Ticket | null>>;
  setTickets: React.Dispatch<React.SetStateAction<Ticket[]>>;
  currentUserId: string;
  latestRequestedTicketIdRef: React.MutableRefObject<string | null>;
  fetchTicketsRef: React.MutableRefObject<(options?: { silent?: boolean }) => Promise<void>>;
}

export function useLegacyTicketChatSync({
  selectedTicket,
  setSelectedTicket,
  setTickets,
  currentUserId,
  latestRequestedTicketIdRef,
  fetchTicketsRef,
}: UseLegacyTicketChatSyncParams) {
  const { notifications, markAsRead } = useNotification();
  const { showToast } = useToast();
  const { upload: uploadMedia } = useMediaUpload();
  const { fetchTicketComments, postTicketComment, clearTicketComments } = useStaffComments();

  const [comments, setComments] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [commentUploading, setCommentUploading] = useState(false);
  const [replyingTo, setReplyingTo] = useState<any | null>(null);
  const commentFileInputRef = React.useRef<HTMLInputElement>(null);

  const selectedTicketRef = useRef<Ticket | null>(selectedTicket);
  selectedTicketRef.current = selectedTicket;
  const bulkSyncDebounceRef = useRef<any>(null);

  const fetchComments = async (ticketId: string) => {
    try {
      const [commentData, activitiesRes] = await Promise.all([
        fetchTicketComments(ticketId),
        ticketingClient.get('/tickets/detail/activities', { params: { id: ticketId } }).catch(() => ({ data: { data: [] } })),
      ]);
      if (latestRequestedTicketIdRef.current && latestRequestedTicketIdRef.current !== ticketId) return [];
      const flat = flattenCommentsTree(commentData || []);
      const rawActivities = activitiesRes.data?.data || [];
      const systemComments = rawActivities.map(formatActivityAsSystemComment);
      const combined = [...flat, ...systemComments].sort((a, b) => {
        const aTime = a?.created_at ? new Date(a.created_at).getTime() : 0;
        const bTime = b?.created_at ? new Date(b.created_at).getTime() : 0;
        return aTime - bTime;
      });
      setComments(combined);
      setActivities(rawActivities);
      return combined;
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  const fetchCommentsRef = useRef(fetchComments);
  fetchCommentsRef.current = fetchComments;

  useEffect(() => {
    if (!selectedTicket) return;
    const ticketId = selectedTicket.id?.toLowerCase();
    const refId = selectedTicket.reference_id?.toLowerCase();
    const convId = (selectedTicket as any).conversation_id?.toLowerCase();

    const unreadNotifs = notifications.filter((n) => {
      if (n.is_read) return false;
      const link = n.link?.toLowerCase() || '';
      const entityId = (n as any).entity_id?.toLowerCase() || '';
      let meta: any = null;
      if (n.metadata) {
        try { meta = typeof n.metadata === 'string' ? JSON.parse(n.metadata) : n.metadata; } catch {}
      }
      const metaEntityId = meta?.entity_id?.toLowerCase() || '';
      const metaTicketId = meta?.ticket_id?.toLowerCase() || '';
      const metaRefId = meta?.reference_id?.toLowerCase() || '';
      const metaConvId = meta?.conversation_id?.toLowerCase() || '';

      if (ticketId && (link.includes(ticketId) || entityId === ticketId || metaEntityId === ticketId || metaTicketId === ticketId)) return true;
      if (refId && (link.includes(refId) || entityId === refId || metaRefId === refId)) return true;
      if (convId && (entityId === convId || metaConvId === convId)) return true;
      return false;
    });

    if (unreadNotifs.length > 0) {
      unreadNotifs.forEach((n) => markAsRead(n.id));
      fetchComments(selectedTicket.id);
      window.dispatchEvent(new CustomEvent('chat_refresh_trigger'));
    }
  }, [selectedTicket, notifications]);

  useEffect(() => {
    const unsubscribe = subscribeToDB(TICKETS_DB, (event) => {
      if (event.type === 'CONVERSATION_UPSERTED' && event.data) {
        const updatedTicket = event.data as Ticket;
        setTickets((prev) => {
          const idx = prev.findIndex((t) => t.id === updatedTicket.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], ...updatedTicket };
            return next;
          }
          return [updatedTicket, ...prev];
        });
      } else if (event.type === 'MESSAGE_INSERTED' && event.data) {
        const newMsg = event.data;
        const targetTicketId = newMsg.conversation_id || event.entityId;
        if (targetTicketId) {
          setTickets((prev) => {
            const idx = prev.findIndex((t) => t.id === targetTicketId);
            if (idx >= 0) {
              const next = [...prev];
              next[idx] = { ...next[idx], last_message_time: new Date().toISOString(), updated_at: new Date().toISOString() };
              return next;
            }
            return prev;
          });
        }
        const currentTicket = selectedTicketRef.current;
        if (currentTicket && (newMsg.conversation_id === currentTicket.id || event.entityId === currentTicket.id)) {
          fetchCommentsRef.current(currentTicket.id);
        }
      } else if (event.type === 'CONVERSATION_DELETED' && event.entityId) {
        const deletedId = event.entityId;
        setTickets((prev) => prev.filter((t) => t.id !== deletedId));
        if (selectedTicketRef.current?.id === deletedId) {
          setSelectedTicket(null);
          setComments([]);
          setActivities([]);
          showToast('This ticket has been deleted.', 'info');
        }
      }
    });

    const handleChatRefresh = () => {
      const currentTicket = selectedTicketRef.current;
      if (currentTicket?.id) {
        setTickets((prev) => {
          const idx = prev.findIndex((t) => t.id === currentTicket.id);
          if (idx >= 0) {
            const next = [...prev];
            next[idx] = { ...next[idx], last_message_time: new Date().toISOString(), updated_at: new Date().toISOString() };
            return next;
          }
          return prev;
        });
      }
    };
    window.addEventListener('chat_refresh_trigger', handleChatRefresh);
    return () => {
      unsubscribe();
      window.removeEventListener('chat_refresh_trigger', handleChatRefresh);
    };
  }, []);

  useEffect(() => {
    const handler = async (notif: any) => {
      if (!notif) return;
      const isTicketEvent =
        notif?.entity_name === 'ticket' ||
        notif?.type === 'ticket_update' ||
        notif?.type === 'support_chat' ||
        notif?.type === 'silent_sync' ||
        (notif?.link && (notif.link.includes('/tickets') || notif.link.includes('/support')));

      if (isTicketEvent) {
        if ((notif.type === 'participant_removed' || notif.type === 'ticket_unassigned') && notif.entity_id) {
          try { await deleteCachedConversation(notif.entity_id, TICKETS_DB, true); } catch (e) { console.warn(e); }
          return;
        }
        if (notif.entity_id) {
          try {
            let notifMeta: any = notif.metadata;
            if (typeof notifMeta === 'string') { try { notifMeta = JSON.parse(notifMeta); } catch {} }
            if (notifMeta?.ticket && notifMeta.ticket.id) {
              await upsertCachedConversation(notifMeta.ticket, TICKETS_DB, true);
            } else {
              const existing = await getCachedConversations(TICKETS_DB);
              const found = existing.find((t) => t.id === notif.entity_id);
              if (found) {
                await upsertCachedConversation(
                  { ...found, ...(notif.status ? { status: notif.status } : {}), ...(notif.payment_status ? { payment_status: notif.payment_status } : {}), updated_at: notif.created_at || new Date().toISOString() },
                  TICKETS_DB,
                  true
                );
              } else {
                const res = await ticketingClient.get('/tickets/detail', { params: { id: notif.entity_id } });
                const singleTicket = res.data?.data || res.data;
                if (singleTicket?.id) await upsertCachedConversation(singleTicket, TICKETS_DB, true);
              }
            }
          } catch (err) {
            console.warn('Failed to upsert SSE ticket into DB:', err);
          }
        } else {
          if (bulkSyncDebounceRef.current) clearTimeout(bulkSyncDebounceRef.current);
          bulkSyncDebounceRef.current = setTimeout(() => fetchTicketsRef.current({ silent: true }), 3000);
        }
        const currentTicket = selectedTicketRef.current;
        if (currentTicket && ((notif?.entity_id && notif.entity_id === currentTicket.id) || (notif?.link && notif.link.toLowerCase().includes(currentTicket.id.toLowerCase())))) {
          fetchCommentsRef.current(currentTicket.id);
        }
      } else {
        const currentTicket = selectedTicketRef.current;
        const isTicketComment =
          (currentTicket && notif?.entity_name === 'ticket' && notif?.entity_id === currentTicket.id) ||
          (currentTicket && notif?.link && notif.link.toLowerCase().includes(currentTicket.id.toLowerCase())) ||
          notif?.event_type === 'comment.created' ||
          notif?.event_type === 'ticket.comment';
        if (isTicketComment && currentTicket) {
          if (notif.comment_id || notif.content) {
            try {
              await insertCachedMessage(
                { id: notif.comment_id || notif.id || `notif_${Date.now()}`, conversation_id: currentTicket.id, content: notif.content || notif.message || '', created_at: notif.created_at || new Date().toISOString() },
                TICKETS_DB,
                true
              );
            } catch (err) { console.warn('Failed to insert SSE comment into DB:', err); }
          }
          fetchCommentsRef.current(currentTicket.id);
        }
      }
    };
    return registerNotificationConsumer('*', handler);
  }, []);

  const handleCommentFilesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setCommentUploading(true);
    const uploaded = [...uploadedImages];
    try {
      for (let i = 0; i < files.length; i++) {
        const uploadUrl = await uploadMedia(files[i], 'comments');
        if (uploadUrl) uploaded.push(String(uploadUrl));
      }
      setUploadedImages(uploaded);
    } catch (err) {
      console.error('Failed to upload files:', err);
    } finally {
      setCommentUploading(false);
      if (commentFileInputRef.current) commentFileInputRef.current.value = '';
    }
  };

  const handleClearTicketHistory = async (ticketId: string) => {
    try {
      await clearTicketComments(ticketId);
      showToast('Ticket chat history cleared', 'success');
      setComments([]);
      fetchComments(ticketId);
    } catch (err: any) {
      showToast(err.response?.data?.error?.message || 'Failed to clear chat history', 'error');
    }
  };

  const handleClearAllTicketComments = async () => {
    try {
      await clearTicketComments();
      showToast('All ticket chat messages cleared', 'success');
      setComments([]);
      if (selectedTicket) fetchComments(selectedTicket.id);
    } catch (err: any) {
      showToast(err.response?.data?.error?.message || 'Failed to clear comments', 'error');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newComment.trim() && uploadedImages.length === 0) || !selectedTicket) return;
    const imagePayload = uploadedImages.map((imgId) => ({ url: imgId }));
    const fileName = imagePayload[0] ? decodeURIComponent(imagePayload[0].url).split('/').pop()?.split('?')[0] : '';
    const finalContent = newComment.trim() || (uploadedImages.length > 0 ? `Sent attachment: ${fileName}` : 'Sent an attachment');
    const tempId = `temp-${Date.now()}`;
    const optimisticComment = {
      id: tempId,
      entity_name: 'ticket',
      entity_id: selectedTicket.id,
      content: finalContent,
      images: imagePayload,
      parent_comment_id: replyingTo ? replyingTo.id : undefined,
      created_at: new Date().toISOString(),
      created_by: { id: currentUserId, name: 'You' },
      status: 'sending',
    };
    setComments((prev) => [...prev, optimisticComment]);
    setNewComment('');
    setUploadedImages([]);
    setReplyingTo(null);
    try {
      await postTicketComment({ ticketId: selectedTicket.id, content: finalContent, images: imagePayload, parentCommentId: optimisticComment.parent_comment_id });
      fetchComments(selectedTicket.id);
    } catch (err) {
      console.error('Failed to post comment:', err);
      setComments((prev) => prev.map((c) => (c.id === tempId ? { ...c, status: 'failed' } : c)));
      showToast('Failed to post comment', 'error');
    }
  };

  const retryComment = async (tempId: string) => {
    const comment = comments.find((c) => c.id === tempId);
    if (!comment || !selectedTicket) return;
    setComments((prev) => prev.map((c) => (c.id === tempId ? { ...c, status: 'sending' } : c)));
    try {
      await postTicketComment({ ticketId: selectedTicket.id, content: comment.content, images: comment.images, parentCommentId: comment.parent_comment_id });
      fetchComments(selectedTicket.id);
    } catch (err) {
      console.error('Failed to retry post comment:', err);
      setComments((prev) => prev.map((c) => (c.id === tempId ? { ...c, status: 'failed' } : c)));
      showToast('Failed to post comment', 'error');
    }
  };

  return {
    notifications,
    comments,
    setComments,
    activities,
    setActivities,
    newComment,
    setNewComment,
    uploadedImages,
    setUploadedImages,
    commentUploading,
    replyingTo,
    setReplyingTo,
    commentFileInputRef,
    fetchComments,
    handleCommentFilesUpload,
    handleClearTicketHistory,
    handleClearAllTicketComments,
    handleAddComment,
    retryComment,
  };
}
