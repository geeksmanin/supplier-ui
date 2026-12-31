import { generateTempMessageId } from '../utils/tempMessageId';
import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import {
  getCurrentUser,
  useToast,
  uploadMediaFile,
  preloadMediaBatch,
  formatTime,
} from '@geeksman/core-ui';
import { useSalesOrderLookup } from '@geeksman/sales';
import { useStaffTicketing } from '@geeksman/ticketing';
import { StaffMember, GroupMemberItem, OrderLineItem } from '@geeksman/comments';
import { useSamwadApi } from './useSamwadApi';
import { useLiveMessages } from './useLiveMessages';
import { useOutboxSummary } from './useOutboxSync';
import { resolveChannelTarget } from '../utils/channelUtils';
import {
  getCachedThreadById,
  upsertCachedThread,
  getCachedMessages,
  searchCachedThreadMessages,
  saveCachedMessages,
  insertCachedMessage,
  deleteCachedThread,
  deleteCachedMessagesForThread,
  deleteCachedMessage,
  toggleCachedMessageDiscard,
  queueOutboxMessage,
  getPendingOutboxMessages,
  removeOutboxMessage,
  recordOutboxSendFailure,
  retryFailedOutboxMessages,
  flushOutbox,
  subscribeToSamwadDB,
  OutboxMessage,
} from '../store/samwadStore';
import {
  MappedChatMessage,
  hasUserPermission,
  mapRawMessageToProps,
  mapRawMessageToCacheRecord,
  mergeAndDeduplicateMessages,
  enrichChatMembers,
  buildOrderLineItems,
} from '../utils/chatMessageMappers';

export interface UseChatControllerOptions {
  channelId: string | null;
  onExit?: () => void;
  onBack?: () => void;
  onSelectMember?: (memberId: string) => void;
  markChannelAsRead?: (channelId: string) => void;
  refreshData?: () => void;
  staffList?: StaffMember[];
  staffDirectoryMap?: Map<string, string>;
}

const DEFAULT_MSG_LIMIT = 200;

export function useChatController({
  channelId,
  onExit,
  onBack,
  onSelectMember,
  markChannelAsRead,
  refreshData,
  staffList: externalStaffList = [],
  staffDirectoryMap,
}: UseChatControllerOptions) {
  const { showToast } = useToast();
  const currentUser = getCurrentUser();
  const currentUserId = currentUser.userId || '';
  const currentUserName = currentUser.userName || (currentUser as any).name || 'You';

  const {
    fetchThreadDetail,
    markThreadAsRead: apiMarkThreadAsRead,
    addParticipant,
    removeParticipant,
    fetchUserDirectory,
    clearThreadMessages: apiClearThreadMessages,
    deleteThread: apiDeleteThread,
    deleteThreadForMe: apiDeleteThreadForMe,
    deleteThreadMessage: apiDeleteThreadMessage,
    toggleThreadMessageDiscard: apiToggleThreadMessageDiscard,
    updateThread: apiUpdateThread,
    updateThreadSettings: apiUpdateThreadSettings,
    fetchMessagesByEndpoint,
    postMessageByEndpoint,
  } = useSamwadApi();

  const { fetchTicketDetail } = useStaffTicketing(undefined, false);
  const { fetchSalesOrder, fetchSalesOrderByRef } = useSalesOrderLookup();

  const cleanId = useMemo(() => {
    return channelId ? channelId.replace(/^(thr|room|ticket|tkt|ord|po)-/, '') : '';
  }, [channelId]);

  const rawConvId = useMemo(() => {
    return channelId ? channelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '') : null;
  }, [channelId]);

  const target = useMemo(() => {
    return resolveChannelTarget(channelId || 'thr-default');
  }, [channelId]);

  const isTicketChannel = Boolean(channelId && (channelId.startsWith('tkt-') || channelId.startsWith('ticket-')));
  const isDirectOrderChannel = Boolean(channelId && channelId.startsWith('ord-'));
  const isDirectPurchaseChannel = Boolean(channelId && channelId.startsWith('po-'));

  const [ticketType, setTicketType] = useState<string>('');
  const [referenceType, setReferenceType] = useState<string>('');
  const isOrderChannel = isDirectOrderChannel || (isTicketChannel && (ticketType === 'order_chat' || referenceType === 'sales_order' || referenceType === 'order'));
  const isPurchaseChannel = isDirectPurchaseChannel || (isTicketChannel && (ticketType === 'purchase_order' || referenceType === 'purchase_order' || referenceType === 'po' || ticketType.includes('purchase')));

  const [internalStaffList, setInternalStaffList] = useState<StaffMember[]>([]);
  const staffList = externalStaffList.length > 0 ? externalStaffList : internalStaffList;

  const [channelMembers, setChannelMembers] = useState<GroupMemberItem[]>([]);
  const [channelGroupDescription, setChannelGroupDescription] = useState<string>('');
  const [channelTitleOverride, setChannelTitleOverride] = useState<string | null>(null);
  const [groupAvatarIconEmoji, setGroupAvatarIconEmoji] = useState<string>('👥');
  const [groupAvatarBgColor, setGroupAvatarBgColor] = useState<string>('#DCFCE7');
  const [subtitle, setSubtitle] = useState<string>('online');
  const [channelCreatedAt, setChannelCreatedAt] = useState<string>('');
  const [channelIsGroup, setChannelIsGroup] = useState<boolean>(false);
  const [channelGroupSettings, setChannelGroupSettings] = useState<any>(null);
  const [channelIsAdmin, setChannelIsAdmin] = useState<boolean>(false);
  const [channelCanDeleteGroup, setChannelCanDeleteGroup] = useState<boolean>(false);
  const [deleteConfirmMsgId, setDeleteConfirmMsgId] = useState<string | null>(null);

  // Order & ticket context metadata
  const [orderCode, setOrderCode] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [orderStatus, setOrderStatus] = useState<string>('picking');
  const [totalAmount, setTotalAmount] = useState<number | string>(0);
  const [shippingAddress, setShippingAddress] = useState<string>('');
  const [orderDate, setOrderDate] = useState<string>('');
  const [orderItems, setOrderItems] = useState<OrderLineItem[]>([]);

  // Messages & pagination state
  const [messages, setMessages] = useState<MappedChatMessage[]>([]);
  const [outboxMessages, setOutboxMessages] = useState<OutboxMessage[]>([]);
  const [isMessagesLoading, setIsMessagesLoading] = useState<boolean>(false);
  const [loadingOlderMessages, setLoadingOlderMessages] = useState<boolean>(false);
  const [hasOlderMessages, setHasOlderMessages] = useState<boolean>(false);
  const [currentOffset, setCurrentOffset] = useState<number>(0);
  const deletingIdsRef = useRef<Set<string>>(new Set());
  const deletedTombstonesRef = useRef<Set<string>>(new Set());
  const lastReadSyncRef = useRef<{ cleanId: string; ts: number }>({ cleanId: '', ts: 0 });

  // Load directory fallback when caller doesn't pass staffList
  useEffect(() => {
    if (!channelId || externalStaffList.length > 0) return;
    fetchUserDirectory()
      .then((users) => {
        if (Array.isArray(users)) {
          setInternalStaffList(
            users.map((u: any) => ({
              id: u.id || u.ID,
              name: u.name || u.email || 'Staff Member',
              role: u.roles?.[0]?.name || u.role || 'Staff Member',
              branch: u.branch_code || u.branch?.name || 'Operations',
              phone: u.phone || '',
              email: u.email || '',
              status: u.status || 'online',
              avatarText: (u.name || 'ST').slice(0, 2).toUpperCase(),
              avatarBg: '#DCFCE7',
            }))
          );
        }
      })
      .catch(() => {});
  }, [channelId, externalStaffList.length, fetchUserDirectory]);

  // 1. Read receipt & active chat window synchronization
  useEffect(() => {
    if (!channelId || !cleanId) return;

    const realTicketId = isTicketChannel ? channelId.replace('tkt-', '').replace('ticket-', '') : '';
    (window as any).activeChatId = channelId;
    (window as any).activeCleanChatId = cleanId;
    (window as any).activeThreadId = cleanId;
    (window as any).activeConversationId = cleanId;
    if (realTicketId) {
      (window as any).activeTicketId = realTicketId;
    }

    window.dispatchEvent(new CustomEvent('samwad_channel_read', { detail: { channelId, cleanId } }));

    getCachedThreadById(channelId)
      .then((found) => {
        if (found && found.unreadCount && found.unreadCount > 0) {
          upsertCachedThread({ ...found, unreadCount: 0, isRead: true }, false);
        }
      })
      .catch(() => {});

    const nowTs = Date.now();
    const shouldSyncServerRead =
      lastReadSyncRef.current.cleanId !== cleanId ||
      nowTs - lastReadSyncRef.current.ts > 10000;
    if (shouldSyncServerRead) {
      lastReadSyncRef.current = { cleanId, ts: nowTs };
      apiMarkThreadAsRead(cleanId);
    }
    if (markChannelAsRead) {
      markChannelAsRead(channelId);
    }

    return () => {
      if ((window as any).activeChatId === channelId) {
        (window as any).activeChatId = null;
        (window as any).activeCleanChatId = null;
        (window as any).activeThreadId = null;
        (window as any).activeConversationId = null;
        if (realTicketId) {
          (window as any).activeTicketId = null;
        }
      }
    };
  }, [channelId, cleanId, isTicketChannel, apiMarkThreadAsRead, markChannelAsRead]);

  // 2. Thread / Ticket / Order metadata + participants loader
  useEffect(() => {
    setChannelTitleOverride(null);
    setChannelIsGroup(false);
    setGroupAvatarIconEmoji('👥');
    setGroupAvatarBgColor('#DCFCE7');
    if (!channelId || channelId === 'default' || (channelId.startsWith('agent-') && channelId !== 'agent-stock' && channelId !== 'agent-task')) {
      setChannelMembers([]);
      setChannelGroupDescription('');
      setChannelCreatedAt('');
      setChannelIsGroup(false);
      setChannelGroupSettings(null);
      setChannelIsAdmin(false);
      setChannelCanDeleteGroup(false);
      return;
    }

    let isCancelled = false;

    const loadTicketMetadata = async () => {
      const realTicketId = channelId.replace('tkt-', '').replace('ticket-', '');
      const tkt = await fetchTicketDetail(realTicketId);
      if (isCancelled || !tkt) return;

      const isSupportChat = tkt.ticket_type === 'support_chat' || tkt.ticket_type === 'support_ticket';
      const cust = tkt.caller_name || tkt.caller_phone || 'Customer';
      const resolvedTitle = tkt.title || (isSupportChat ? `Support • ${cust}` : `Order Discussion #${tkt.reference_id || ''}`);
      const status = tkt.status || 'open';

      setTicketType(tkt.ticket_type || '');
      setReferenceType(tkt.reference_type || '');
      setChannelTitleOverride(resolvedTitle);
      setSubtitle(isSupportChat ? `Customer Support • ${cust} • Status: ${status}` : `Order Ticket • Status: ${status}`);
      setOrderCode(tkt.reference_id || resolvedTitle);
      setCustomerName(cust);
      setOrderStatus(status);
      setOrderDate(tkt.created_at || '');

      if (tkt.reference_id) {
        try {
          const ordData: any = await fetchSalesOrderByRef(tkt.reference_id).catch(() => fetchSalesOrder(tkt.reference_id));
          if (isCancelled) return;
          const ord = ordData?.order || ordData;
          const lines = ordData?.lines || ord?.lines || ord?.items || [];
          if (ord) {
            if (ord.total_amount) setTotalAmount(ord.total_amount);
            if (ord.status) setOrderStatus(ord.status);
            const addr = ord.shipping_address_snapshot_json?.address_line1
              ? `${ord.shipping_address_snapshot_json.address_line1}, ${ord.shipping_address_snapshot_json.city || ''} ${ord.shipping_address_snapshot_json.postal_code || ''}`
              : ord.shipping_address || '';
            if (addr) setShippingAddress(addr);
          }
          if (Array.isArray(lines) && lines.length > 0) {
            setOrderItems(buildOrderLineItems(lines));
          }
        } catch {}
      }
    };

    const loadOrderMetadata = async () => {
      const realOrderId = channelId.replace('ord-', '');
      const ordData: any = await fetchSalesOrder(realOrderId);
      if (isCancelled || !ordData) return;
      const ord = ordData?.order || ordData;
      if (ord) {
        const code = ord.order_number || ord.code || ord.order?.order_number || ord.order?.code || `ORD-${realOrderId.slice(0, 6).toUpperCase()}`;
        const cust = ord.customer_name || ord.customer_name_snapshot || ord.order?.customer_name || ord.customer?.name || 'Customer';
        const status = ord.status || ord.order?.status || 'picking';
        setOrderCode(code);
        setCustomerName(cust);
        setOrderStatus(status);
        setTotalAmount(ord.total_amount || ord.order?.total_amount || 0);
        setShippingAddress(ord.shipping_address || ord.order?.shipping_address || ord.address || '');
        setOrderDate(ord.order_date || ord.created_at || ord.order?.created_at || '');
        setChannelTitleOverride(`${code} • ${cust}`);
        setSubtitle(`Status: ${status} • Warehouse Picking Dispatch`);
        const rawLines = ord.lines || ord.order_lines || ord.items || ord.order_items || ord.order?.lines || ord.order?.items || [];
        setOrderItems(buildOrderLineItems(rawLines));
      }
    };

    const loadStandardThread = async () => {
      // 1. Hydrate immediately from local SQLite so offline / cold-start renders real group name
      const cachedThread =
        (await getCachedThreadById(cleanId)) ||
        (await getCachedThreadById(`thr-${cleanId}`)) ||
        (await getCachedThreadById(channelId));
      if (!isCancelled && cachedThread) {
        const isDirectCached = cachedThread.type === 'direct';
        const isGrpCached = !isDirectCached && cachedThread.type !== 'order';
        setChannelIsGroup(isGrpCached);
        const cachedIcon =
          (typeof cachedThread.query === 'object' ? cachedThread.query?.String : cachedThread.query) ||
          cachedThread.avatarText ||
          '👥';
        const cachedBg =
          (typeof cachedThread.subquery === 'object' ? cachedThread.subquery?.String : cachedThread.subquery) ||
          cachedThread.avatarBg ||
          '#DCFCE7';
        setGroupAvatarIconEmoji(cachedIcon);
        setGroupAvatarBgColor(cachedBg);
        if (cachedThread.description) {
          setChannelGroupDescription(String(cachedThread.description));
        }
        if (cachedThread.title) {
          setChannelTitleOverride(cachedThread.title);
        }
        setSubtitle(cachedThread.subtitle || (isDirectCached ? 'online' : 'Operational Team'));
      }

      // 2. Fetch latest thread metadata from backend in the background
      const thread = await fetchThreadDetail(cleanId);
      if (isCancelled || !thread) return;

      const isDirect = thread.type === 'direct';
      const isGrp = !isDirect && thread.type !== 'order';
      setChannelIsGroup(isGrp);
      const gIcon = (typeof thread.query === 'object' ? thread.query?.String : thread.query) || '👥';
      const gBg = (typeof thread.subquery === 'object' ? thread.subquery?.String : thread.subquery) || '#DCFCE7';
      setGroupAvatarIconEmoji(gIcon);
      setGroupAvatarBgColor(gBg);

      const desc = typeof thread.description === 'object' ? thread.description?.String : thread.description || '';
      setChannelGroupDescription(desc);
      setChannelCreatedAt(thread.created_at || '');

      const rawParts = thread.participants || [];
      const selfPart = rawParts.find((p: any) => (p.user_id || p.id) === currentUserId);
      const isOwner =
        (thread.created_by_id && thread.created_by_id === currentUserId) ||
        (thread.owner_id && thread.owner_id === currentUserId) ||
        (thread.created_by && (typeof thread.created_by === 'object' ? thread.created_by.String === currentUserId : thread.created_by === currentUserId));
      const isAdminUser =
        Boolean(isOwner) ||
        Boolean(selfPart && (selfPart.role === 'admin' || selfPart.role === 'owner' || selfPart.is_admin)) ||
        hasUserPermission('admin') ||
        hasUserPermission('*');
      const canDel = isAdminUser || hasUserPermission('samwad_group:delete');
      setChannelIsAdmin(isAdminUser);
      setChannelCanDeleteGroup(canDel);
      setChannelGroupSettings(thread.settings || null);

      let initialTitle = thread.title || (isDirect ? 'Direct Chat' : 'Team Conversation');
      if (Array.isArray(rawParts) && rawParts.length > 0) {
        const membersList = rawParts.map((p: any) => ({
          id: p.user_id,
          name: p.user_id,
          role: p.role || 'Member',
          userType: p.user_type || 'staff',
          statusText: p.role || 'Member',
          is_admin: p.role === 'admin' || p.is_admin,
        }));
        const enriched = await enrichChatMembers(membersList, staffList, fetchUserDirectory, staffDirectoryMap);
        if (!isCancelled) {
          setChannelMembers(enriched);
          if (isDirect) {
            const other = enriched.find((m) => m.id !== currentUserId);
            if (other?.name && other.name !== 'Staff Member') {
              initialTitle = other.name;
            }
          }
          setChannelTitleOverride(initialTitle);
          setSubtitle(isDirect ? 'online' : `${enriched.length} participants`);
        }
      } else {
        setChannelMembers([]);
        setChannelTitleOverride(initialTitle);
        setSubtitle(isDirect ? 'online' : 'Operational Team');
      }
    };

    if (isTicketChannel) {
      loadTicketMetadata().catch((err) => console.warn('Ticket metadata load warning:', err));
    } else if (isOrderChannel) {
      loadOrderMetadata().catch((err) => console.warn('Order metadata load warning:', err));
    } else {
      loadStandardThread().catch((err) => console.warn('Thread metadata load warning:', err));
    }

    return () => {
      isCancelled = true;
    };
  }, [channelId, cleanId, isTicketChannel, isOrderChannel, currentUserId, staffList, fetchTicketDetail, fetchSalesOrder, fetchSalesOrderByRef, fetchThreadDetail, fetchUserDirectory, staffDirectoryMap]);

  useEffect(() => {
    if (!cleanId || typeof window === 'undefined') return;
    const handleSettingsUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{ threadId?: string; settings?: any }>).detail;
      if (!detail?.threadId || detail.threadId !== cleanId) return;
      if (detail.settings && typeof detail.settings === 'object') {
        setChannelGroupSettings((prev: any) => ({ ...(prev || {}), ...detail.settings }));
      }
    };
    const handleThreadUpdated = (e: Event) => {
      const detail = (e as CustomEvent<{
        threadId?: string;
        title?: string;
        description?: string;
        query?: string;
        subquery?: string;
      }>).detail;
      if (!detail?.threadId || detail.threadId !== cleanId) return;
      if (detail.title) {
        setChannelTitleOverride(detail.title);
      }
      if (detail.description !== undefined) {
        setChannelGroupDescription(detail.description || '');
      }
      if (detail.query !== undefined) {
        setGroupAvatarIconEmoji(detail.query || '👥');
      }
      if (detail.subquery !== undefined) {
        setGroupAvatarBgColor(detail.subquery || '#DCFCE7');
      }
    };
    const handleThreadDeleted = (e: Event) => {
      const detail = (e as CustomEvent<{ threadId?: string }>).detail;
      if (!detail?.threadId || detail.threadId !== cleanId) return;
      if (onBack) onBack();
      else if (onExit) onExit();
    };
    window.addEventListener('samwad_thread_settings_updated', handleSettingsUpdated);
    window.addEventListener('samwad_thread_updated', handleThreadUpdated);
    window.addEventListener('samwad_thread_deleted', handleThreadDeleted);
    return () => {
      window.removeEventListener('samwad_thread_settings_updated', handleSettingsUpdated);
      window.removeEventListener('samwad_thread_updated', handleThreadUpdated);
      window.removeEventListener('samwad_thread_deleted', handleThreadDeleted);
    };
  }, [cleanId, onBack, onExit]);

  // 3. Cache-first message hydration + background HTTP sync
  useEffect(() => {
    setMessages([]);
    setCurrentOffset(0);
    setHasOlderMessages(false);

    if (!channelId || channelId === 'default' || (channelId.startsWith('agent-') && channelId !== 'agent-stock' && channelId !== 'agent-task')) {
      setIsMessagesLoading(false);
      return;
    }

    setIsMessagesLoading(true);
    let isCancelled = false;

    Promise.all([getCachedMessages(cleanId), getPendingOutboxMessages(cleanId)])
      .then(([cached, outbox]) => {
        if (isCancelled) return;
        setOutboxMessages(outbox || []);
        const activeCached = (cached || []).filter((cm: any) => cm && !deletedTombstonesRef.current.has(String(cm.id)));
        const cachedMap = new Map<string, any>();
        for (const cm of activeCached) {
          if (cm && cm.id) cachedMap.set(String(cm.id), cm);
        }
        const cachedMapped = activeCached.map((m: any, idx: number) =>
          mapRawMessageToProps(m, cleanId, idx, (pId) => cachedMap.get(String(pId)))
        );
        const outboxMapped = (outbox || []).map((o) => ({
          ...o.messageProps,
          status: (o.status === 'failed' ? 'failed' : 'pending') as 'pending' | 'failed',
          canRetry: o.status !== 'sending',
        }));
        const combined = [...cachedMapped, ...outboxMapped];
        if (combined.length > 0) {
          setMessages(combined);
          const mediaUrls = cachedMapped.map((m) => m.mediaUrl).filter(Boolean) as string[];
          if (mediaUrls.length > 0) {
            preloadMediaBatch(mediaUrls);
          }
        }
      })
      .catch(() => {});

    const fetchRealMessages = async () => {
      try {
        const rawMsgs = await fetchMessagesByEndpoint(target.fetchEndpoint, {
          limit: DEFAULT_MSG_LIMIT,
          offset: 0,
          order: 'desc',
        });
        if (isCancelled) return;

        if (Array.isArray(rawMsgs)) {
          const activeRaw = rawMsgs.filter((rm: any) => rm && !deletedTombstonesRef.current.has(String(rm.id)));
          const rawMap = new Map<string, any>();
          for (const rm of activeRaw) {
            if (rm && rm.id) rawMap.set(String(rm.id), rm);
          }
          const mapped = activeRaw.map((m: any, idx: number) =>
            mapRawMessageToProps(m, cleanId, idx, (pId) => rawMap.get(String(pId)))
          );
          mapped.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));

          setCurrentOffset(mapped.length);
          setHasOlderMessages(rawMsgs.length >= DEFAULT_MSG_LIMIT);

          const mediaUrls = activeRaw
            .map((m: any) => (typeof m.media_url === 'object' ? m.media_url?.String : m.media_url) || m.mediaUrl)
            .filter(Boolean);
          if (mediaUrls.length > 0) {
            preloadMediaBatch(mediaUrls);
          }

          await saveCachedMessages(
            cleanId,
            activeRaw.map((m: any) => mapRawMessageToCacheRecord(m, cleanId)),
            true,
            true
          );
        } else {
          setMessages([]);
        }
      } catch (err) {
        console.warn('Real messages fetch warning:', err);
      } finally {
        if (!isCancelled) {
          setIsMessagesLoading(false);
        }
      }
    };

    fetchRealMessages();

    const handleVisibilityReconcile = () => {
      if (document.visibilityState === 'visible') {
        fetchRealMessages();
      }
    };
    const handleFocusReconcile = () => {
      fetchRealMessages();
    };
    document.addEventListener('visibilitychange', handleVisibilityReconcile);
    window.addEventListener('focus', handleFocusReconcile);

    return () => {
      isCancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityReconcile);
      window.removeEventListener('focus', handleFocusReconcile);
    };
  }, [channelId, cleanId, target.fetchEndpoint, fetchMessagesByEndpoint]);

  // 4. Real-time IDB subscription + delete/clear mutations
  const { messages: liveMessages } = useLiveMessages(rawConvId);

  useEffect(() => {
    if (!rawConvId) {
      setOutboxMessages([]);
      return;
    }
    const refreshOutbox = () => {
      getPendingOutboxMessages(cleanId)
        .then((list) => setOutboxMessages(list || []))
        .catch(() => {});
    };
    const unsub = subscribeToSamwadDB((event) => {
      if (event.type === 'MESSAGE_DELETED' && event.entityId) {
        const deletedId = String(event.entityId);
        deletedTombstonesRef.current.add(deletedId);
        setMessages((prev) => prev.filter((m) => String(m.id) !== deletedId));
      } else if (event.type === 'MESSAGES_CLEARED') {
        const clearedId = String(event.entityId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
        if (!clearedId || clearedId === rawConvId) {
          setMessages([]);
        }
      } else if (event.type === 'OUTBOX_DELIVERED') {
        const tempId = event.data?.tempId;
        if (tempId) {
          setMessages((prev) => prev.filter((m) => String(m.id) !== String(tempId)));
        }
        refreshOutbox();
      } else if (event.type === 'OUTBOX_CHANGED' || event.type === 'CLEAR') {
        refreshOutbox();
      } else if (event.type === 'MESSAGE_UPDATED' && event.data) {
        const updatedClean = String(event.entityId || '').replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
        if (Array.isArray(event.data) && (!updatedClean || updatedClean === rawConvId)) {
          getCachedMessages(rawConvId)
            .then((cached) => {
              if (!cached) return;
              const mapped = cached
                .filter((m) => !deletedTombstonesRef.current.has(String(m.id)))
                .map((m, idx) => mapRawMessageToProps(m, rawConvId, idx));
              mapped.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
              setMessages(mapped);
            })
            .catch(() => {});
          return;
        }
        const items = Array.isArray(event.data) ? event.data : [event.data];
        const byId = new Map(items.filter((u: any) => u?.id).map((u: any) => [String(u.id), u]));
        if (byId.size > 0) {
          setMessages((prev) =>
            prev.map((m) => {
              const upd = byId.get(String(m.id));
              if (!upd) return m;
              const nextMeta = { ...((m as any).metadata || {}), ...(upd.metadata || {}) };
              const handleSearchMessages = useCallback(
    async (query: string) => {
      if (!cleanId) return [];
      const rows = await searchCachedThreadMessages(cleanId, query, 50);
      return rows
        .filter((cm: any) => cm && !deletedTombstonesRef.current.has(String(cm.id)))
        .map((m: any, idx: number) => mapRawMessageToProps(m, cleanId, idx));
    },
    [cleanId]
  );

  const handleEnsureMessageVisible = useCallback((targetMsg: any) => {
    if (!targetMsg?.id) return false;
    setMessages((prev) => {
      if (prev.some((m) => String(m.id) === String(targetMsg.id))) return prev;
      const next = [targetMsg, ...prev];
      next.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
      return next;
    });
    return true;
  }, []);

  return {
                ...m,
                ...(upd.content !== undefined ? { content: upd.content } : {}),
                ...(upd.is_discarded !== undefined ? { isDiscarded: Boolean(upd.is_discarded) } : {}),
                ...(upd.discarded_by !== undefined ? { discardedBy: upd.discarded_by } : {}),
                metadata: nextMeta,
              };
            })
          );
        }
      }
    });
    return unsub;
  }, [rawConvId, cleanId]);

  const mergedMessages = useMemo(() => {
    const outboxMapped: MappedChatMessage[] = (outboxMessages || []).map((o) => ({
      ...o.messageProps,
      id: o.tempId,
      status: (o.status === 'failed' ? 'failed' : 'pending') as 'pending' | 'failed',
      canRetry: o.status !== 'sending',
      _createdAt: o.messageProps?._createdAt || o.createdAt || 0,
    }));
    const outboxMap = new Map(outboxMapped.map((om) => [String(om.id), om]));
    const updatedMessages = messages.map((m) => {
      const om = outboxMap.get(String(m.id));
      return om ? { ...m, status: om.status, canRetry: om.canRetry } : m;
    });
    const existingIds = new Set(updatedMessages.map((m) => String(m.id)));
    const combinedWithOutbox = [
      ...updatedMessages,
      ...outboxMapped.filter((om) => !existingIds.has(String(om.id))),
    ];
    return mergeAndDeduplicateMessages(combinedWithOutbox, liveMessages, cleanId);
  }, [messages, outboxMessages, liveMessages, cleanId]);

  const outboxSummary = useOutboxSummary(cleanId || undefined);

  const handleRetryOutbox = useCallback(async () => {
    if (!cleanId) return;
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      showToast('You are offline. Messages will send when connected.', 'warning');
      return;
    }
    await retryFailedOutboxMessages(cleanId);
    const res = await flushOutbox(postMessageByEndpoint, { forceAll: true, conversationId: cleanId });
    if (res.sent > 0) {
      showToast(res.sent === 1 ? '1 queued message sent' : `${res.sent} queued messages sent`, 'success');
    } else if (res.failed > 0) {
      showToast('Some messages could not be sent yet. Please check your connection.', 'warning');
    }
  }, [cleanId, postMessageByEndpoint, showToast]);

  const handleRetryMessage = useCallback(
    async (msgId: string) => {
      if (!cleanId || !msgId) return;
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        showToast('You are offline. Message will send when connected.', 'warning');
        return;
      }
      await retryFailedOutboxMessages(cleanId, msgId);
      const res = await flushOutbox(postMessageByEndpoint, { forceAll: true, conversationId: cleanId });
      if (res.sent > 0) {
        showToast('Queued message sent', 'success');
      } else if (res.failed > 0) {
        showToast('Could not send message yet. Please try again.', 'warning');
      }
    },
    [cleanId, postMessageByEndpoint, showToast]
  );

  const handleDiscardOutboxMessage = useCallback(async (tempId: string) => {
    await removeOutboxMessage(tempId, true);
    setMessages((prev) => prev.filter((m) => String(m.id) !== String(tempId)));
    setOutboxMessages((prev) => prev.filter((m) => String(m.tempId) !== String(tempId)));
  }, []);

  // 5. Offline outbox auto-flush on mount, online reconnection, and focus
  useEffect(() => {
    const syncOutbox = async (forceAll = false) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) return;
      try {
        await flushOutbox(postMessageByEndpoint, { forceAll });
      } catch (e) {
        console.warn('[useChatController] Outbox auto-flush error:', e);
      }
    };

    syncOutbox(false);
    const handleOnline = () => syncOutbox(true);
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [postMessageByEndpoint, channelId]);

  // 6. Load older messages pagination
  const handleLoadOlderMessages = useCallback(async () => {
    if (!channelId || loadingOlderMessages) return;
    setLoadingOlderMessages(true);
    try {
      const older = await fetchMessagesByEndpoint(target.fetchEndpoint, {
        limit: DEFAULT_MSG_LIMIT,
        offset: currentOffset,
        order: 'desc',
      });
      if (Array.isArray(older) && older.length > 0) {
        const mappedOlder = older.map((m: any, idx: number) => mapRawMessageToProps(m, cleanId, idx));
        mappedOlder.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
        setMessages((prev) => [...mappedOlder, ...prev]);
        setCurrentOffset((prev) => prev + older.length);
        setHasOlderMessages(older.length >= DEFAULT_MSG_LIMIT);
      } else {
        setHasOlderMessages(false);
      }
    } catch (err) {
      console.warn('Failed to load older messages:', err);
    } finally {
      setLoadingOlderMessages(false);
    }
  }, [channelId, cleanId, target.fetchEndpoint, currentOffset, loadingOlderMessages, fetchMessagesByEndpoint]);

  // 7. Send message (with double-tap guard, media upload, optimistic state & offline outbox)
  const lastSentMsgRef = useRef<{ text: string; time: number } | null>(null);

  const handleSendMessage = useCallback(
    async (
      text: string,
      mediaUrl?: string,
      mediaFile?: File,
      replyToMsgId?: string,
      mediaType?: string,
      photos?: string[]
    ) => {
      const trimmed = text.trim();
      if (!channelId || (!trimmed && !mediaUrl && !mediaFile && (!photos || photos.length === 0))) return;

      const now = Date.now();
      if (
        !mediaFile &&
        (!photos || photos.length === 0) &&
        lastSentMsgRef.current &&
        lastSentMsgRef.current.text === trimmed &&
        now - lastSentMsgRef.current.time < 1500
      ) {
        return;
      }
      lastSentMsgRef.current = { text: trimmed, time: now };

      const cleanConvId = target.entityId || rawConvId || channelId;
      const replyTarget = replyToMsgId ? mergedMessages.find((m) => m.id === replyToMsgId) : undefined;
      const tempId = generateTempMessageId(now);
      const nowIso = new Date(now).toISOString();

      let previewUrl = mediaUrl;
      if (!previewUrl && mediaFile) {
        try {
          previewUrl = URL.createObjectURL(mediaFile);
        } catch {}
      }

      const optimisticMsg: MappedChatMessage = {
        id: tempId,
        senderId: currentUserId || 'usr-self',
        senderName: currentUserName,
        content: text,
        mediaUrl: previewUrl,
        mediaType: previewUrl || mediaFile || (photos && photos.length > 0) ? mediaType || 'image' : undefined,
        timestamp: formatTime(nowIso),
        isSelf: true,
        status: 'pending',
        photos: photos && photos.length > 0 ? photos : undefined,
        metadata: photos && photos.length > 0 ? { photos, balance_photos: photos } : undefined,
        _createdAt: now,
        createdAt: nowIso,
        created_at: nowIso,
        replyToId: replyToMsgId ? String(replyToMsgId) : undefined,
        replyTo: replyTarget
          ? {
              senderName: replyTarget.senderName,
              snippet: replyTarget.content,
              mediaUrl: replyTarget.mediaUrl,
              mediaType: replyTarget.mediaType,
              messageId: replyTarget.id,
            }
          : undefined,
      };

      setMessages((prev) => [...prev, optimisticMsg]);

      let finalMediaUrl = mediaUrl;
      let finalMediaType = mediaType;

      if (mediaFile) {
        try {
          const folder = finalMediaType?.startsWith('audio') ? 'samwad_audio' : 'samwad';
          const uploaded = await uploadMediaFile(mediaFile, folder);
          if (uploaded) {
            finalMediaUrl = uploaded;
            finalMediaType = mediaFile.type || finalMediaType || 'image/jpeg';
          }
        } catch (err) {
          console.warn('Background media upload failed:', err);
          if (finalMediaUrl?.startsWith('blob:')) {
            finalMediaUrl = undefined;
          }
          if (!trimmed) {
            setMessages((prev) => prev.filter((m) => m.id !== tempId));
            showToast('Failed to upload photo. Please try again.', 'error');
            return;
          }
          setMessages((prev) =>
            prev.map((m) => (m.id === tempId ? { ...m, mediaUrl: undefined, mediaType: undefined } : m))
          );
          showToast('Photo upload failed; sending text message only.', 'warning');
        }
      }

      if (finalMediaUrl && finalMediaUrl.startsWith('blob:')) {
        finalMediaUrl = undefined;
      }
      if (!trimmed && !finalMediaUrl && (!photos || photos.length === 0)) {
        setMessages((prev) => prev.filter((m) => m.id !== tempId));
        return;
      }

      const payload = {
        ...target.payloadBuilder(
          text,
          replyToMsgId,
          finalMediaUrl,
          finalMediaUrl ? finalMediaType || 'image/jpeg' : undefined,
          mediaFile?.name || (finalMediaType?.startsWith('audio') ? 'voice_note.webm' : 'photo.jpg'),
          photos
        ),
        client_msg_id: tempId,
        created_at: nowIso,
      };
      const queuedMessageProps: MappedChatMessage = {
        ...optimisticMsg,
        mediaUrl: finalMediaUrl,
        mediaType: finalMediaUrl || (photos && photos.length > 0) ? finalMediaType || 'image' : undefined,
      };

      const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      if (isOffline) {
        await queueOutboxMessage({
          tempId,
          conversationId: cleanConvId,
          endpoint: target.postEndpoint,
          payload,
          messageProps: queuedMessageProps,
          createdAt: now,
          status: 'pending',
          clientMsgId: tempId,
        });
        return;
      }

      // Write-ahead persistence while request is in flight (no Retry until server responds/fails)
      const inFlightRecord: OutboxMessage = {
        tempId,
        conversationId: cleanConvId,
        endpoint: target.postEndpoint,
        payload,
        messageProps: queuedMessageProps,
        createdAt: now,
        status: 'sending',
        lastAttemptAt: now,
        clientMsgId: tempId,
      };
      await queueOutboxMessage(inFlightRecord, false);

      try {
        const created = await postMessageByEndpoint(target.postEndpoint, payload);
        await removeOutboxMessage(tempId, true);
        const serverMediaUrl = (typeof created?.media_url === 'object' ? created?.media_url?.String : created?.media_url) || finalMediaUrl;
        const finalId = created?.id || created?.ID || tempId;
        const createdReplyTo = created?.reply_to || created?.replyTo;

        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempId
              ? {
                  ...m,
                  id: finalId,
                  mediaUrl: serverMediaUrl,
                  mediaType: serverMediaUrl ? finalMediaType || 'image' : undefined,
                  photos: photos && photos.length > 0 ? photos : m.photos,
                  metadata: photos && photos.length > 0 ? { photos, balance_photos: photos } : m.metadata,
                  status: 'sent',
                }
              : m
          )
        );

        if (created?.id) {
          insertCachedMessage(
            {
              id: created.id,
              conversation_id: cleanConvId,
              sender_id: currentUserId || 'usr-self',
              sender_name: currentUserName,
              content: text,
              media_url: serverMediaUrl,
              media_type: serverMediaUrl ? finalMediaType || 'image/jpeg' : undefined,
              created_at: created.created_at || nowIso,
              status: 'sent',
              reply_to_id: replyToMsgId,
              client_msg_id: tempId,
              metadata: photos && photos.length > 0 ? { photos, balance_photos: photos } : created.metadata,
              reply_to:
                createdReplyTo ||
                (replyTarget
                  ? {
                      sender_name: replyTarget.senderName,
                      content: replyTarget.content,
                      text: replyTarget.content,
                      media_url: replyTarget.mediaUrl,
                      media_type: replyTarget.mediaType,
                      id: replyTarget.id,
                    }
                  : undefined),
            },
            true
          ).catch(() => {});
        }
      } catch (err) {
        console.warn('Failed to post message, updating offline outbox for retry:', err);
        const failure = await recordOutboxSendFailure(inFlightRecord, err);
        const nextStatus = failure.isPermanentFailure ? 'failed' : 'pending';
        setMessages((prev) =>
          prev.map((m) =>
            m.id === tempId ? { ...m, status: nextStatus, canRetry: true } : m
          )
        );
      }
    },
    [channelId, target, rawConvId, mergedMessages, currentUserId, currentUserName, showToast, postMessageByEndpoint]
  );

  // 8. Participant & Group Management Handlers
  const handleAddParticipants = useCallback(
    async (staffIds: string[]) => {
      if (!channelId) return;
      try {
        for (const staffId of staffIds) {
          const matchedEntry = staffList.find((s) => s.id === staffId);
          const isTeam = matchedEntry?.principalType === 'team';
          await addParticipant(cleanId, {
            user_id: staffId,
            role: 'member',
            principal_type: isTeam ? 'team' : 'user',
            principal_id: staffId,
            user_type: 'staff',
          });
        }
        const thread = await fetchThreadDetail(cleanId);
        if (thread && Array.isArray(thread.participants)) {
          const membersList = thread.participants.map((p: any) => {
            const matched = staffList.find((s) => s.id === (p.principal_id || p.user_id));
            return {
              id: p.user_id,
              name: matched?.name || p.user_id,
              role: matched?.principalType === 'team' ? (matched.role || 'Team') : (p.role || 'Member'),
              userType: p.user_type || 'staff',
              principalType: p.principal_type === 'team' ? ('team' as const) : ('user' as const),
              memberNames: matched?.memberNames,
              statusText: p.role || 'Member',
              is_admin: p.role === 'admin' || p.is_admin,
            };
          });
          const enriched = await enrichChatMembers(membersList, staffList, fetchUserDirectory, staffDirectoryMap);
          setChannelMembers(enriched);
          setSubtitle(`${enriched.length} participants`);
        }
      } catch (err) {
        console.error('Failed to add participants:', err);
      }
    },
    [channelId, cleanId, addParticipant, fetchThreadDetail, staffList, fetchUserDirectory, staffDirectoryMap]
  );

  const handleRemoveParticipant = useCallback(
    async (member: GroupMemberItem) => {
      if (!channelId) return;
      try {
        await removeParticipant(cleanId, member.id);
        setChannelMembers((prev) => {
          const next = prev.filter((m) => m.id !== member.id);
          setSubtitle(`${next.length} participants`);
          return next;
        });
      } catch (err) {
        console.error('Failed to remove participant:', err);
      }
    },
    [channelId, cleanId, removeParticipant]
  );

  const handleExitGroup = useCallback(async () => {
    if (!channelId) return;
    try {
      if (currentUserId) {
        await removeParticipant(cleanId, currentUserId);
      }
    } catch (err) {
      console.error('Failed to exit group:', err);
    } finally {
      onExit?.();
    }
  }, [channelId, cleanId, currentUserId, removeParticipant, onExit]);

  const handleDeleteThreadAction = useCallback(
    async (successMsg: string, errorMsg: string, deleteForMeOnly = false) => {
      if (!channelId) return;
      try {
        if (deleteForMeOnly) {
          await apiDeleteThreadForMe(cleanId);
        } else {
          await apiDeleteThread(cleanId);
        }
        await deleteCachedThread(channelId);
        await deleteCachedThread(cleanId);
        showToast(successMsg, 'success');
        onExit?.();
        refreshData?.();
      } catch (err: any) {
        showToast(err?.response?.data?.error?.message || errorMsg, 'error');
      }
    },
    [channelId, cleanId, apiDeleteThread, apiDeleteThreadForMe, showToast, onExit, refreshData]
  );

  const handleDeleteGroup = useCallback(
    () => handleDeleteThreadAction('Group deleted successfully', 'Failed to delete group'),
    [handleDeleteThreadAction]
  );

  const handleDeleteChat = useCallback(
    () => handleDeleteThreadAction('Chat deleted successfully', 'Failed to delete chat'),
    [handleDeleteThreadAction]
  );

  const handleDeleteChatForMe = useCallback(
    () => handleDeleteThreadAction('Chat removed', 'Failed to remove chat', true),
    [handleDeleteThreadAction]
  );

  const handleUpdateGroupInfo = useCallback(
    async (title: string, description?: string, icon?: string, color?: string) => {
      if (!channelId) return;
      try {
        const payload: { title?: string; description?: string; query?: string; subquery?: string } = {
          title,
          description,
        };
        if (icon !== undefined) {
          payload.query = icon;
        }
        if (color !== undefined) {
          payload.subquery = color;
        }
        await apiUpdateThread(cleanId, payload);
        setChannelTitleOverride(title);
        setChannelGroupDescription(description || '');
        if (icon !== undefined) {
          setGroupAvatarIconEmoji(icon || '👥');
        }
        if (color !== undefined) {
          setGroupAvatarBgColor(color || '#DCFCE7');
        }
        try {
          const cached = (await getCachedThreadById(cleanId)) || (await getCachedThreadById(channelId));
          if (cached) {
            await upsertCachedThread(
              {
                ...cached,
                title,
                description: description || '',
                ...(icon !== undefined ? { query: icon, avatarText: icon || '👥' } : {}),
                ...(color !== undefined ? { subquery: color, avatarBg: color || '#DCFCE7' } : {}),
              },
              true
            );
          }
        } catch {
          // Non-blocking cache update
        }
        showToast('Group details updated', 'success');
        refreshData?.();
      } catch (err: any) {
        showToast(err?.response?.data?.error?.message || 'Failed to update group info', 'error');
        throw err;
      }
    },
    [channelId, cleanId, apiUpdateThread, showToast, refreshData]
  );

  const handleUploadGroupIcon = useCallback(async (file: File): Promise<string> => {
    return await uploadMediaFile(file, 'samwad');
  }, []);

  const handleUpdateGroupSettings = useCallback(
    async (settings: any) => {
      if (!channelId) return;
      try {
        await apiUpdateThreadSettings(cleanId, settings);
        setChannelGroupSettings(settings);
        showToast('Group permissions updated', 'success');
      } catch (err: any) {
        showToast(err?.response?.data?.error?.message || 'Failed to update settings', 'error');
      }
    },
    [channelId, cleanId, apiUpdateThreadSettings, showToast]
  );

  const handleClearChat = useCallback(async () => {
    if (!channelId) return;
    try {
      await apiClearThreadMessages(cleanId);
      await deleteCachedMessagesForThread(cleanId);
      await deleteCachedMessagesForThread(channelId);
      setMessages([]);
      showToast('Messages cleared', 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.error?.message || 'Failed to clear chat', 'error');
    }
  }, [channelId, cleanId, apiClearThreadMessages, showToast]);

  const handleDeleteMessage = useCallback((msgId: string) => {
    setDeleteConfirmMsgId(msgId);
  }, []);

  const handleConfirmDelete = useCallback(async () => {
    if (!channelId || !deleteConfirmMsgId) return;
    const msgId = String(deleteConfirmMsgId);
    if (deletingIdsRef.current.has(msgId)) return;

    deletingIdsRef.current.add(msgId);
    deletedTombstonesRef.current.add(msgId);
    setDeleteConfirmMsgId(null);

    let removedSnapshot: MappedChatMessage | undefined;
    setMessages((prev) => {
      removedSnapshot = prev.find((m) => String(m.id) === msgId);
      return prev.filter((m) => String(m.id) !== msgId);
    });
    deleteCachedMessage(msgId).catch(() => {});

    try {
      await apiDeleteThreadMessage(cleanId, msgId);
      showToast('Message deleted', 'success');
    } catch (err: any) {
      if (err?.response?.status === 404) {
        showToast('Message deleted', 'success');
      } else {
        deletedTombstonesRef.current.delete(msgId);
        if (removedSnapshot) {
          const snapshotToRestore = removedSnapshot;
          setMessages((prev) => {
            if (prev.some((m) => String(m.id) === msgId)) return prev;
            const restored = [...prev, snapshotToRestore];
            restored.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
            return restored;
          });
          insertCachedMessage(mapRawMessageToCacheRecord(snapshotToRestore, cleanId), false).catch(() => {});
        }
        showToast(err?.response?.data?.error?.message || 'Failed to delete message', 'error');
      }
    } finally {
      deletingIdsRef.current.delete(msgId);
    }
  }, [channelId, cleanId, deleteConfirmMsgId, apiDeleteThreadMessage, showToast]);

  const handleToggleDiscardMessage = useCallback(
    async (msgId: string, isDiscarded: boolean) => {
      if (!channelId || !msgId) return;
      setMessages((prev) =>
        prev.map((m) =>
          m.id === msgId
            ? {
                ...m,
                isDiscarded,
                discardedBy: isDiscarded ? currentUserName : undefined,
                discardedAt: isDiscarded ? new Date().toISOString() : undefined,
                metadata: {
                  ...((m as any).metadata || {}),
                  is_discarded: isDiscarded,
                  discarded_by: isDiscarded ? currentUserName : undefined,
                  discarded_at: isDiscarded ? new Date().toISOString() : undefined,
                },
              }
            : m
        )
      );
      await toggleCachedMessageDiscard(msgId, isDiscarded, currentUserName);
      try {
        await apiToggleThreadMessageDiscard(cleanId, msgId, isDiscarded);
        showToast(isDiscarded ? 'Message marked as discarded' : 'Message restored', 'success');
      } catch {
        showToast(isDiscarded ? 'Message marked as discarded' : 'Message restored', 'info');
      }
    },
    [channelId, cleanId, currentUserName, apiToggleThreadMessageDiscard, showToast]
  );

  const handleSelectMember = useCallback(
    (member: GroupMemberItem) => {
      if (!member || member.isSelf || (currentUserId && member.id === currentUserId)) return;
      onSelectMember?.(member.id);
    },
    [currentUserId, onSelectMember]
  );

  const handleAttachOptionClick = useCallback(
    (opt: string) => {
      showToast(`Attachment option: ${opt}`, 'info');
    },
    [showToast]
  );

  const handleSearchMessages = useCallback(
    async (query: string) => {
      if (!cleanId) return [];
      const rows = await searchCachedThreadMessages(cleanId, query, 50);
      return rows
        .filter((cm: any) => cm && !deletedTombstonesRef.current.has(String(cm.id)))
        .map((m: any, idx: number) => mapRawMessageToProps(m, cleanId, idx));
    },
    [cleanId]
  );

  const handleEnsureMessageVisible = useCallback((targetMsg: any) => {
    if (!targetMsg?.id) return false;
    setMessages((prev) => {
      if (prev.some((m) => String(m.id) === String(targetMsg.id))) return prev;
      const next = [targetMsg, ...prev];
      next.sort((a, b) => (a._createdAt || 0) - (b._createdAt || 0));
      return next;
    });
    return true;
  }, []);

  return {
    channelId,
    cleanId,
    isTicketChannel,
    isOrderChannel,
    isPurchaseChannel,
    ticketType,
    referenceType,
    channelTitleOverride,
    subtitle,
    groupAvatarIconEmoji,
    groupAvatarBgColor,
    channelMembers,
    channelGroupDescription,
    channelCreatedAt,
    channelIsGroup,
    channelGroupSettings,
    channelIsAdmin,
    channelCanDeleteGroup,
    orderCode,
    customerName,
    orderStatus,
    totalAmount,
    shippingAddress,
    orderDate,
    orderItems,
    staffList,
    currentUserId,
    mergedMessages,
    outboxSummary,
    onRetryOutbox: handleRetryOutbox,
    onRetryMessage: handleRetryMessage,
    onDiscardOutboxMessage: handleDiscardOutboxMessage,
    isMessagesLoading,
    loadingOlderMessages,
    hasOlderMessages,
    deleteConfirmMsgId,
    onCancelDeleteMessage: () => setDeleteConfirmMsgId(null),
    onBack: onBack || onExit,
    onLoadOlderMessages: handleLoadOlderMessages,
    onSendMessage: handleSendMessage,
    onAddParticipants: handleAddParticipants,
    onRemoveMember: handleRemoveParticipant,
    onSelectMember: handleSelectMember,
    onExitGroup: handleExitGroup,
    onUpdateGroupInfo: handleUpdateGroupInfo,
    onUploadGroupIcon: handleUploadGroupIcon,
    onUpdateGroupSettings: handleUpdateGroupSettings,
    onDeleteGroup: handleDeleteGroup,
    onDeleteChat: handleDeleteChat,
    onDeleteChatForMe: handleDeleteChatForMe,
    onClearChat: handleClearChat,
    onDeleteMessage: handleDeleteMessage,
    onConfirmDelete: handleConfirmDelete,
    onToggleDiscardMessage: handleToggleDiscardMessage,
    onAttachOptionClick: handleAttachOptionClick,
    onSearchMessages: handleSearchMessages,
    onEnsureMessageVisible: handleEnsureMessageVisible,
  };
}

export type ChatControllerState = ReturnType<typeof useChatController>;
