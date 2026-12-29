import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  formatTime,
  getCurrentUser,
  isMessageFromSelf,
  uploadMediaFile,
} from '@geeksman/core-ui';
import {
  GroupMemberItem,
  useLiveMessages,
  WhatsAppMessageProps,
} from '@geeksman/comments';
import type { TaskTicket } from './useStaffTaskAgent';
import type {
  TaskThreadChatControllerState,
  TaskThreadClient,
  TaskThreadSummary,
} from '../staff/StaffTaskAgentView.types';
import { buildTaskBriefSummary, resolveTaskUserName } from '../../utils/taskFormatting';

export interface UseStaffTaskThreadChatProps {
  selectedTask: TaskTicket | null;
  threadClient?: TaskThreadClient;
  onUnreadCleared?: (taskId: string) => void;
  onThreadActivity?: (taskId: string, patch: Partial<TaskThreadSummary>) => void;
  showToast?: (message: string, type?: 'success' | 'error' | 'info') => void;
}

function unwrapString(val: any): string {
  if (typeof val === 'string') return val;
  if (val && typeof val === 'object' && typeof val.String === 'string') {
    return val.Valid === false ? '' : val.String;
  }
  return '';
}

function parsePhotosList(raw: any): string[] {
  if (Array.isArray(raw)) {
    return raw.map((x) => (typeof x === 'string' ? x : unwrapString(x?.url))).filter(Boolean);
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed.filter(Boolean);
    } catch {
      return [raw.trim()];
    }
  }
  return [];
}

function mapSamwadMessageToWhatsApp(
  m: any,
  currentUserId: string,
  currentUserName: string,
  currentUserEmail: string
): WhatsAppMessageProps {
  const id = String(m.id || m.ID || '');
  const senderId = unwrapString(m.sender_id) || unwrapString(m.user_id);
  const content =
    unwrapString(m.content) || unwrapString(m.text) || unwrapString(m.body) || '';
  const rawCreatedAt =
    unwrapString(m.created_at) || unwrapString(m.timestamp) || new Date().toISOString();
  const createdMs =
    typeof m._createdAt === 'number'
      ? m._createdAt
      : Date.parse(String(rawCreatedAt)) || Date.now();

  const meta = m.metadata && typeof m.metadata === 'object' ? m.metadata : {};
  const photos = parsePhotosList(m.photos ?? meta.photos ?? meta.balance_photos);
  const mediaUrl =
    unwrapString(m.media_url) || unwrapString(m.mediaUrl) || photos[0] || undefined;
  const mediaType =
    unwrapString(m.media_type) ||
    unwrapString(m.mediaType) ||
    unwrapString(meta.media_type) ||
    (mediaUrl ? 'image/jpeg' : undefined);
  const rawSenderName = unwrapString(m.sender_name) || unwrapString(m.senderName);
  const rawSenderEmail = unwrapString(m.sender_email);
  const isSelf =
    typeof m.isSelf === 'boolean'
      ? m.isSelf
      : typeof m.is_self === 'boolean'
        ? m.is_self
        : isMessageFromSelf({
            sender_id: senderId,
            sender_name: rawSenderName,
            sender_email: rawSenderEmail,
            user_id: currentUserId,
          }) ||
          Boolean(currentUserId && senderId === currentUserId) ||
          Boolean(currentUserEmail && rawSenderEmail && rawSenderEmail === currentUserEmail);

  const senderName = rawSenderName || (isSelf ? currentUserName || 'You' : 'Team Member');

  const replyToId =
    unwrapString(m.reply_to_id) ||
    unwrapString(m.replyToId) ||
    unwrapString(m.parent_comment_id) ||
    undefined;
  const rawReplyTo = m.reply_to || m.replyTo;
  const quotedTask = meta?.quoted_task;
  const replyTo = rawReplyTo
    ? {
        messageId: rawReplyTo.messageId || rawReplyTo.id || replyToId,
        senderName:
          unwrapString(rawReplyTo.senderName) ||
          unwrapString(rawReplyTo.sender_name) ||
          'Member',
        snippet:
          unwrapString(rawReplyTo.snippet) ||
          unwrapString(rawReplyTo.content) ||
          unwrapString(rawReplyTo.text) ||
          unwrapString(rawReplyTo.body),
        mediaUrl: unwrapString(rawReplyTo.mediaUrl) || unwrapString(rawReplyTo.media_url) || undefined,
        mediaType: unwrapString(rawReplyTo.mediaType) || unwrapString(rawReplyTo.media_type) || undefined,
      }
    : quotedTask
      ? {
          messageId: `task-brief-${String(quotedTask.id || '')}`,
          senderName: unwrapString(quotedTask.sender_name) || 'Staff',
          snippet: unwrapString(quotedTask.snippet) || unwrapString(quotedTask.title) || 'Group Task',
          mediaUrl: unwrapString(quotedTask.media_url) || undefined,
          mediaType: quotedTask.media_url ? 'image/jpeg' : undefined,
        }
      : undefined;

  return {
    id,
    senderId,
    senderName,
    content,
    timestamp: formatTime(rawCreatedAt),
    _createdAt: createdMs,
    created_at: rawCreatedAt,
    isSelf,
    isGroup: true,
    status: m.status || 'sent',
    type: m.type || (mediaUrl ? 'media' : 'text'),
    mediaUrl,
    mediaType,
    mediaName: unwrapString(m.media_name) || unwrapString(m.mediaName) || unwrapString(meta.media_name) || undefined,
    photos: photos.length > 0 ? photos : undefined,
    replyToId: replyToId || undefined,
    replyTo,
    isDiscarded: Boolean(m.is_discarded ?? m.isDiscarded),
    discardedBy: unwrapString(m.discarded_by) || unwrapString(m.discardedBy) || undefined,
    discardedAt: unwrapString(m.discarded_at) || unwrapString(m.discardedAt) || undefined,
    canDelete: isSelf,
    canDiscard: isSelf,
    metadata: meta,
  } as WhatsAppMessageProps;
}

export function useStaffTaskThreadChat({
  selectedTask,
  threadClient,
  onUnreadCleared,
  onThreadActivity,
  showToast,
}: UseStaffTaskThreadChatProps): TaskThreadChatControllerState {
  const user = getCurrentUser();
  const currentUserId = user?.userId || '';
  const currentUserName = user?.userName || user?.userEmail || 'Staff';
  const currentUserEmail = user?.userEmail || '';

  const [thread, setThread] = useState<TaskThreadSummary | null>(null);
  const [threadLoading, setThreadLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [httpMessages, setHttpMessages] = useState<WhatsAppMessageProps[]>([]);
  const [staffList, setStaffList] = useState<TaskThreadChatControllerState['staffList']>([]);
  const seqRef = useRef(1);

  const activeTaskIdRef = useRef<string | null>(selectedTask?.id || null);
  activeTaskIdRef.current = selectedTask?.id || null;
  const activeThreadIdRef = useRef<string>(thread?.id || '');
  activeThreadIdRef.current = thread?.id || '';

  const threadClientRef = useRef(threadClient);
  threadClientRef.current = threadClient;

  const { messages: liveMessages } = useLiveMessages(thread?.id || null);

  useEffect(() => {
    const fetchDir = threadClientRef.current?.fetchUserDirectory;
    if (!fetchDir) return;
    let cancelled = false;
    fetchDir({ limit: 200 })
      .then((rows) => {
        if (cancelled || !Array.isArray(rows)) return;
        const mapped = rows
          .filter((u: any) => u && (u.id || u.user_id))
          .map((u: any) => ({
            id: String(u.id || u.user_id),
            name: String(u.name || u.display_name || u.full_name || u.email || 'Staff'),
            role: u.role || u.designation || '',
            branch: u.branch_name || u.branch || '',
            branchCode: u.branch_code || '',
          }));
        setStaffList(mapped);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshThreadAndMessages = useCallback(
    async (taskId: string, existingThreadId?: string) => {
      const client = threadClientRef.current;
      if (!client || !taskId) return null;
      const resolved = existingThreadId
        ? thread
        : await client.resolveThreadByEntity('ticket', taskId);
      if (activeTaskIdRef.current !== taskId) return null;
      const thrId = existingThreadId || resolved?.id;
      if (!thrId) return null;
      if (resolved && !existingThreadId) {
        setThread(resolved);
      }
      const msgs = await client.fetchThreadMessages(thrId, { limit: 150 });
      if (activeTaskIdRef.current !== taskId) return null;
      if (Array.isArray(msgs)) {
        setHttpMessages(
          msgs.map((m) =>
            mapSamwadMessageToWhatsApp(m, currentUserId, currentUserName, currentUserEmail)
          )
        );
      }
      return thrId;
    },
    [currentUserEmail, currentUserId, currentUserName, thread]
  );

  useEffect(() => {
    const taskId = selectedTask?.id || '';
    setThread(null);
    setHttpMessages([]);
    if (!taskId || !threadClientRef.current) {
      setThreadLoading(false);
      return;
    }

    let cancelled = false;
    setThreadLoading(true);

    (async () => {
      try {
        const resolved = await threadClientRef.current!.resolveThreadByEntity('ticket', taskId);
        if (cancelled || activeTaskIdRef.current !== taskId) return;
        setThread(resolved);
        if (resolved?.id) {
          void threadClientRef.current!.markThreadAsRead(resolved.id);
          onUnreadCleared?.(taskId);
          const msgs = await threadClientRef.current!.fetchThreadMessages(resolved.id, { limit: 150 });
          if (cancelled || activeTaskIdRef.current !== taskId) return;
          if (Array.isArray(msgs)) {
            setHttpMessages(
              msgs.map((m) =>
                mapSamwadMessageToWhatsApp(m, currentUserId, currentUserName, currentUserEmail)
              )
            );
          }
        }
      } catch (err) {
        console.warn('[useStaffTaskThreadChat] Failed to resolve thread:', err);
      } finally {
        if (!cancelled && activeTaskIdRef.current === taskId) {
          setThreadLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [selectedTask?.id, currentUserId, currentUserName, currentUserEmail, onUnreadCleared]);

  useEffect(() => {
    if (typeof window === 'undefined' || !thread?.id || !selectedTask?.id) return;
    const targetThreadId = thread.id;
    const targetTaskId = selectedTask.id;

    const handleMsgSync = (e: Event) => {
      const detail = (e as CustomEvent<any>).detail;
      const evThreadId = String(detail?.threadId || '');
      if (!evThreadId || evThreadId !== targetThreadId) return;
      if (detail?.messageId && (detail?.content || detail?.media_url)) {
        const mapped = mapSamwadMessageToWhatsApp(
          {
            id: detail.messageId,
            content: detail.content,
            sender_id: detail.sender_id,
            sender_name: detail.sender_name,
            created_at: detail.created_at || new Date().toISOString(),
            media_url: detail.media_url,
            media_type: detail.media_type,
            reply_to_id: detail.reply_to_id,
            metadata: detail.metadata,
          },
          currentUserId,
          currentUserName,
          currentUserEmail
        );
        setHttpMessages((prev) =>
          prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped]
        );
      }
      void refreshThreadAndMessages(targetTaskId, targetThreadId);
      if (detail?.content && onThreadActivity) {
        onThreadActivity(targetTaskId, {
          id: targetThreadId,
          last_message_snippet: detail.content,
          last_message_at: new Date().toISOString(),
        });
      }
    };

    const handleVisibilityReconcile = () => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      void refreshThreadAndMessages(targetTaskId, targetThreadId);
    };

    const handleFocusReconcile = () => {
      void refreshThreadAndMessages(targetTaskId, targetThreadId);
    };

    const syncInterval = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        void refreshThreadAndMessages(targetTaskId, targetThreadId);
      }
    }, 8000);

    window.addEventListener('samwad_message_created', handleMsgSync);
    window.addEventListener('samwad_message_updated', handleMsgSync);
    window.addEventListener('samwad_message_deleted', handleMsgSync);
    document.addEventListener('visibilitychange', handleVisibilityReconcile);
    window.addEventListener('focus', handleFocusReconcile);
    return () => {
      window.clearInterval(syncInterval);
      window.removeEventListener('samwad_message_created', handleMsgSync);
      window.removeEventListener('samwad_message_updated', handleMsgSync);
      window.removeEventListener('samwad_message_deleted', handleMsgSync);
      document.removeEventListener('visibilitychange', handleVisibilityReconcile);
      window.removeEventListener('focus', handleFocusReconcile);
    };
  }, [
    thread?.id,
    selectedTask?.id,
    refreshThreadAndMessages,
    onThreadActivity,
    currentUserId,
    currentUserName,
    currentUserEmail,
  ]);

  const ensureThreadId = useCallback(async (): Promise<string | null> => {
    if (activeThreadIdRef.current) return activeThreadIdRef.current;
    const client = threadClientRef.current;
    const taskId = activeTaskIdRef.current;
    if (!client || !taskId) return null;
    const resolved = await client.resolveThreadByEntity('ticket', taskId);
    if (resolved?.id && activeTaskIdRef.current === taskId) {
      setThread(resolved);
      activeThreadIdRef.current = resolved.id;
      return resolved.id;
    }
    return null;
  }, []);

  const dispatchMessage = useCallback(
    async (payload: Record<string, any>) => {
      const client = threadClientRef.current;
      const taskId = activeTaskIdRef.current;
      if (!client || !taskId) return;

      setSending(true);
      try {
        const thrId = await ensureThreadId();
        if (!thrId) {
          showToast?.('Group thread is still initializing — please try again', 'error');
          return;
        }
        const fullPayload = {
          sender_type: 'staff',
          client_msg_id: `task-msg-${Date.now()}-${seqRef.current++}`,
          created_at: new Date().toISOString(),
          ...payload,
        };
        const created = await client.sendThreadMessage(thrId, fullPayload);
        if (created) {
          const mapped = mapSamwadMessageToWhatsApp(
            created,
            currentUserId,
            currentUserName,
            currentUserEmail
          );
          setHttpMessages((prev) =>
            prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped]
          );
          onThreadActivity?.(taskId, {
            id: thrId,
            last_message_snippet: mapped.content || (mapped.mediaUrl ? 'Photo' : ''),
            last_message_at: String(mapped.created_at || new Date().toISOString()),
            unread_count: 0,
          });
        }
      } catch (err: any) {
        console.error('[useStaffTaskThreadChat] Failed to send message:', err);
        const msg = err?.response?.data?.error?.message || 'Failed to send message';
        showToast?.(msg, 'error');
      } finally {
        setSending(false);
      }
    },
    [currentUserEmail, currentUserId, currentUserName, ensureThreadId, onThreadActivity, showToast]
  );

  const buildReplyOptions = useCallback(
    (replyToMsgId?: string) => {
      if (!replyToMsgId || replyToMsgId.startsWith('legacy-')) return {};
      if (replyToMsgId.startsWith('task-brief-') && selectedTask) {
        const summary = buildTaskBriefSummary(selectedTask);
        return {
          metadata: {
            quoted_task: {
              id: selectedTask.id,
              title: selectedTask.title,
              snippet: summary.snippet,
              sender_name: summary.creator,
              media_url: summary.firstImageUrl,
            },
          },
        };
      }
      return { reply_to_id: replyToMsgId };
    },
    [selectedTask]
  );

  const handleSendMessage = useCallback(
    (text: string, replyToMsgId?: string) => {
      const clean = text.trim();
      if (!clean) return;
      void dispatchMessage({
        type: 'text',
        text: clean,
        content: clean,
        ...buildReplyOptions(replyToMsgId),
      });
    },
    [buildReplyOptions, dispatchMessage]
  );

  const handleSendImage = useCallback(
    async (url: string, caption: string, replyToMsgId?: string, file?: File, photos?: string[]) => {
      let mediaUrl = url;
      if (file) {
        try {
          mediaUrl = (await uploadMediaFile(file, 'samwad')) || url;
        } catch {
          showToast?.('Failed to upload photo', 'error');
          return;
        }
      }
      const cleanCaption = caption || '';
      const replyOpts = buildReplyOptions(replyToMsgId);
      const mergedMeta = {
        ...(replyOpts.metadata || {}),
        ...(photos && photos.length > 0 ? { photos, balance_photos: photos } : {}),
      };
      await dispatchMessage({
        type: 'media',
        text: cleanCaption,
        content: cleanCaption,
        media_url: mediaUrl,
        media_type: file?.type || 'image/jpeg',
        media_name: file?.name || 'photo.jpg',
        ...(Object.keys(mergedMeta).length > 0 ? { metadata: mergedMeta } : {}),
        ...(replyOpts.reply_to_id ? { reply_to_id: replyOpts.reply_to_id } : {}),
      });
    },
    [buildReplyOptions, dispatchMessage, showToast]
  );

  const handleSendImages = useCallback(
    async (images: Array<{ url: string; caption?: string; file?: File }>, replyToMsgId?: string) => {
      for (const item of images) {
        await handleSendImage(item.url, item.caption || '', replyToMsgId, item.file);
      }
    },
    [handleSendImage]
  );

  const handleSendDocument = useCallback(
    async (url: string, fileName: string, replyToMsgId?: string, file?: File) => {
      let mediaUrl = url;
      if (file) {
        try {
          mediaUrl = (await uploadMediaFile(file, 'samwad')) || url;
        } catch {
          showToast?.('Failed to upload document', 'error');
          return;
        }
      }
      await dispatchMessage({
        type: 'media',
        text: fileName,
        content: fileName,
        media_url: mediaUrl,
        media_type: file?.type || 'application/octet-stream',
        media_name: fileName,
        ...buildReplyOptions(replyToMsgId),
      });
    },
    [buildReplyOptions, dispatchMessage, showToast]
  );

  const handleSendVoiceNote = useCallback(
    async (audioOrDuration: File | number, durationSeconds?: number) => {
      if (audioOrDuration instanceof File) {
        try {
          const mediaUrl = await uploadMediaFile(audioOrDuration, 'samwad');
          const label = `Voice note (${durationSeconds || 0}s)`;
          await dispatchMessage({
            type: 'media',
            text: label,
            content: label,
            media_url: mediaUrl,
            media_type: audioOrDuration.type || 'audio/webm',
            media_name: audioOrDuration.name || 'voice_note.webm',
            metadata: { duration: durationSeconds || 0 },
          });
        } catch {
          showToast?.('Failed to upload voice note', 'error');
        }
        return;
      }
      const label = `Voice note (${audioOrDuration}s)`;
      await dispatchMessage({
        type: 'text',
        text: label,
        content: label,
      });
    },
    [dispatchMessage, showToast]
  );

  const handleDeleteMessage = useCallback(
    async (messageId: string) => {
      if (!messageId || messageId.startsWith('legacy-')) return;
      const client = threadClientRef.current;
      const thrId = activeThreadIdRef.current;
      if (!client?.deleteThreadMessage || !thrId) return;
      try {
        await client.deleteThreadMessage(thrId, messageId);
        setHttpMessages((prev) => prev.filter((m) => m.id !== messageId));
      } catch {
        showToast?.('Failed to delete message', 'error');
      }
    },
    [showToast]
  );

  const handleToggleDiscardMessage = useCallback(
    async (messageId: string, isDiscarded: boolean) => {
      if (!messageId || messageId.startsWith('legacy-')) return;
      const client = threadClientRef.current;
      const thrId = activeThreadIdRef.current;
      if (!client?.toggleThreadMessageDiscard || !thrId) return;
      try {
        await client.toggleThreadMessageDiscard(thrId, messageId, isDiscarded);
        setHttpMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, isDiscarded } : m))
        );
      } catch {
        showToast?.('Failed to update message discard status', 'error');
      }
    },
    [showToast]
  );

  const handleAddParticipants = useCallback(async (staffIds: string[]) => {
    const client = threadClientRef.current;
    const thrId = activeThreadIdRef.current;
    const taskId = activeTaskIdRef.current;
    if (!client?.addParticipant || !thrId || !taskId) return;
    for (const sid of staffIds) {
      await client.addParticipant(thrId, { user_id: sid, principal_type: 'user', principal_id: sid });
    }
    const updated = await client.resolveThreadByEntity('ticket', taskId);
    if (updated && activeTaskIdRef.current === taskId) setThread(updated);
  }, []);

  const handleRemoveMember = useCallback(async (member: GroupMemberItem) => {
    const client = threadClientRef.current;
    const thrId = activeThreadIdRef.current;
    const taskId = activeTaskIdRef.current;
    if (!client?.removeParticipant || !thrId || !taskId) return;
    await client.removeParticipant(thrId, member.id);
    const updated = await client.resolveThreadByEntity('ticket', taskId);
    if (updated && activeTaskIdRef.current === taskId) setThread(updated);
  }, []);

  const handleUpdateGroupInfo = useCallback(async (title: string, description?: string) => {
    const client = threadClientRef.current;
    const thrId = activeThreadIdRef.current;
    const taskId = activeTaskIdRef.current;
    if (!client?.updateThread || !thrId || !taskId) return;
    await client.updateThread(thrId, { title, description });
    const updated = await client.resolveThreadByEntity('ticket', taskId);
    if (updated && activeTaskIdRef.current === taskId) setThread(updated);
  }, []);

  const handleUpdateGroupSettings = useCallback(async (settings: Record<string, any>) => {
    const client = threadClientRef.current;
    const thrId = activeThreadIdRef.current;
    const taskId = activeTaskIdRef.current;
    if (!client?.updateThreadSettings || !thrId || !taskId) return;
    await client.updateThreadSettings(thrId, settings);
    const updated = await client.resolveThreadByEntity('ticket', taskId);
    if (updated && activeTaskIdRef.current === taskId) setThread(updated);
  }, []);

  const mergedMessages = useMemo(() => {
    const map = new Map<string, WhatsAppMessageProps>();

    const legacyUpdates = selectedTask?.metadata?.updates || [];
    for (const upd of legacyUpdates) {
      if (upd.card?.kind === 'task_checklist_initial' && !(upd.images || []).length) continue;
      const legacyId = `legacy-${upd.id}`;
      const rawImgs = parsePhotosList(upd.images);
      const author = upd.author || resolveTaskUserName(selectedTask?.created_by) || 'Staff';
      const createdAt = upd.created_at || selectedTask?.created_at || new Date(0).toISOString();
      map.set(legacyId, {
        id: legacyId,
        senderId: author,
        senderName: author,
        content: upd.text || '',
        timestamp: formatTime(createdAt),
        _createdAt: Date.parse(createdAt) || 0,
        created_at: createdAt,
        isSelf: Boolean(currentUserName && author === currentUserName),
        isGroup: true,
        status: 'sent',
        mediaUrl: rawImgs[0],
        mediaType: rawImgs[0] ? 'image' : undefined,
        photos: rawImgs.length > 0 ? rawImgs : undefined,
        canDelete: false,
        canDiscard: false,
        metadata: { isLegacyReadOnly: true },
      });
    }

    for (const msg of httpMessages) {
      map.set(msg.id, msg);
    }

    for (const live of liveMessages) {
      const mapped = mapSamwadMessageToWhatsApp(
        live,
        currentUserId,
        currentUserName,
        currentUserEmail
      );
      if (!map.has(mapped.id)) {
        map.set(mapped.id, mapped);
      }
    }

    const sorted = Array.from(map.values()).sort(
      (a, b) => Number(a._createdAt || 0) - Number(b._createdAt || 0)
    );
    const byId = new Map(sorted.map((m) => [m.id, m]));
    return sorted.map((m) => {
      if (m.replyToId && byId.has(m.replyToId)) {
        const parent = byId.get(m.replyToId)!;
        if (!m.replyTo) {
          return {
            ...m,
            replyTo: {
              messageId: parent.id,
              senderName: parent.senderName,
              snippet: parent.content || (parent.mediaUrl ? 'Photo' : ''),
              mediaUrl: parent.mediaUrl,
              mediaType: parent.mediaType,
            },
          };
        }
        if (m.replyTo.senderName === 'Member' || !m.replyTo.mediaUrl) {
          return {
            ...m,
            replyTo: {
              ...m.replyTo,
              senderName: m.replyTo.senderName === 'Member' ? parent.senderName : m.replyTo.senderName,
              mediaUrl: m.replyTo.mediaUrl || parent.mediaUrl,
              mediaType: m.replyTo.mediaType || parent.mediaType,
            },
          };
        }
      }
      return m;
    });
  }, [selectedTask, httpMessages, liveMessages, currentUserId, currentUserName, currentUserEmail]);

  const members: GroupMemberItem[] = useMemo(() => {
    const rawParts = Array.isArray(thread?.participants) ? thread!.participants! : [];
    return rawParts.map((p: any, idx: number) => ({
      id: String(p.user_id || p.principal_id || p.id || idx),
      name: String(
        p.display_name ||
          p.name ||
          (p.principal_type === 'team' ? 'Assigned Team (#369)' : 'Team Member')
      ),
      role: p.role === 'admin' ? 'admin' : 'member',
      isSelf: Boolean(currentUserId && (p.user_id === currentUserId || p.principal_id === currentUserId)),
    }));
  }, [thread, currentUserId]);

  return {
    threadId: thread?.id || '',
    thread,
    threadLoading,
    sending,
    currentUserId,
    messages: mergedMessages,
    members,
    staffList,
    onSendMessage: handleSendMessage,
    onSendImage: handleSendImage,
    onSendImages: handleSendImages,
    onSendDocument: handleSendDocument,
    onSendVoiceNote: handleSendVoiceNote,
    onDeleteMessage: handleDeleteMessage,
    onToggleDiscardMessage: handleToggleDiscardMessage,
    onAddParticipants: handleAddParticipants,
    onRemoveMember: handleRemoveMember,
    onUpdateGroupInfo: handleUpdateGroupInfo,
    onUpdateGroupSettings: handleUpdateGroupSettings,
  };
}
