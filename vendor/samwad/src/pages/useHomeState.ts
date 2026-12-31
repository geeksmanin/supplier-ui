import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getCurrentUser, unregisterPushNotifications, useToast, useCurrentUserPhoto, resolveMediaUrl } from '@geeksman/core-ui';
import { performSamwadLogout } from '../utils/logoutHelper';
import { StaffMember } from '@geeksman/comments';
import { saveCachedThreads, getCachedThreads, subscribeToSamwadDB, syncThreadsDelta, upsertCachedThread } from '../store/samwadStore';
import { ChannelItem } from '../types/chat';
import { useSamwadAgents } from '../agents/registry';
import { useSamwadApi } from '../hooks/useSamwadApi';
import { useOutboxSummary } from '../hooks/useOutboxSync';
import { useHomeDesktopChannel } from '../hooks/useHomeDesktopChannel';
import { useAppVersionAndUpdate } from '../hooks/useAppVersionAndUpdate';
import { DynamicFilterTab, CANONICAL_FILTER_TABS, formatTicketFilterTabs } from '../utils/filterTabs';
import { BATCH_SIZE, mapTicketToChannelItem, mapCachedToChannelItem } from './homeChannelMappers';
import { useHomeAgentBadges } from './useHomeAgentBadges';
import { useHomeFilteredChannels } from './useHomeFilteredChannels';
import { useHomeStaffDirectory } from './useHomeStaffDirectory';
import { useHomeRealtimeEvents } from './useHomeRealtimeEvents';
import { createGroupChat, startDirectChat } from './homeChatActions';

export {
  staffDirectoryMap,
  mapTicketToChannelItem,
  mapCachedToChannelItem,
} from './homeChannelMappers';

let memoryCachedChannels: ChannelItem[] = [];
let memoryCachedFilterTabs: DynamicFilterTab[] = CANONICAL_FILTER_TABS;
let memoryCachedTicketOffset: number = 0;

export function useHomeState(isDesktop: boolean) {
  const [searchParams] = useSearchParams();
  const { showToast } = useToast();
  const {
    fetchThreads,
    fetchThreadDetail,
    createThread,
    markThreadAsRead,
    fetchUserDirectory,
    fetchFilterTabs: getFilterTabs,
  } = useSamwadApi();

  const [filterTabs, setFilterTabsState] = useState<DynamicFilterTab[]>(memoryCachedFilterTabs);
  const setFilterTabs = useCallback((tabs: DynamicFilterTab[] | ((prev: DynamicFilterTab[]) => DynamicFilterTab[])) => {
    setFilterTabsState((prev) => {
      const next = typeof tabs === 'function' ? tabs(prev) : tabs;
      memoryCachedFilterTabs = next;
      return next;
    });
  }, []);

  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'chats' | 'agents' | 'orders' | 'directory' | 'settings'>(
    (searchParams.get('tab') as any) || 'chats'
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['chats', 'agents', 'orders', 'directory', 'settings'].includes(tabParam)) {
      setActiveTab(tabParam as any);
    }
  }, [searchParams]);

  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(memoryCachedChannels.length === 0);
  const [isInitialSyncing, setIsInitialSyncing] = useState(false);
  const [isDeltaSyncing, setIsDeltaSyncing] = useState<boolean>(false);

  const { agents } = useSamwadAgents();
  const [channels, setChannelsState] = useState<ChannelItem[]>(memoryCachedChannels);
  const setChannels = useCallback((updater: React.SetStateAction<ChannelItem[]>) => {
    setChannelsState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      memoryCachedChannels = next;
      return next;
    });
  }, []);

  const [ticketOffset, setTicketOffsetState] = useState<number>(memoryCachedTicketOffset);
  const setTicketOffset = useCallback((updater: React.SetStateAction<number>) => {
    setTicketOffsetState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      memoryCachedTicketOffset = next;
      return next;
    });
  }, []);

  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isLoadingMore, setIsLoadingMore] = useState<boolean>(false);

  const readChannelIdsRef = useRef<Set<string>>(new Set());
  const selectDesktopChannelRef = useRef<((id: string | null) => void) | null>(null);
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const userEmail = currentUser.userEmail || '';
  const tenantCode = currentUser.tenantCode || '';

  const { staffList, isRefreshingStaff, loadStaffDirectory } = useHomeStaffDirectory(fetchUserDirectory);

  useHomeRealtimeEvents({
    setChannels,
    fetchThreadDetail,
    readChannelIdsRef,
  });

  useEffect(() => {
    const unsubscribe = subscribeToSamwadDB((event) => {
      if (event.type === 'THREAD_DELETED' && event.entityId) {
        setChannels((prev) => prev.filter((c) => c.id !== event.entityId));
        return;
      }
      if (event.type === 'THREAD_UPSERTED' && event.data) {
        const updated = mapCachedToChannelItem(event.data);
        if (readChannelIdsRef.current.has(updated.id)) {
          updated.unreadCount = 0;
          updated.isRead = true;
        }
        setChannels((prev) => {
          const idx = prev.findIndex((c) => c.id === updated.id);
          if (idx >= 0) {
            const next = [...prev];
            const existing = next[idx];
            const mergedUnread = readChannelIdsRef.current.has(updated.id) ? 0 : updated.unreadCount;
            next[idx] = { ...existing, ...updated, unreadCount: mergedUnread, isRead: mergedUnread === 0 };
            return next;
          }
          return [updated, ...prev];
        });
        return;
      }
      if (event.type === 'BULK_SYNC' && Array.isArray(event.data)) {
        const incoming = event.data.map(mapCachedToChannelItem);
        setChannels((prev) => {
          const incomingMap = new Map(incoming.map((item) => [item.id, item]));
          const updatedExisting = prev.map((ch) => incomingMap.get(ch.id) || ch);
          const existingIds = new Set(prev.map((c) => c.id));
          const trulyNew = incoming.filter((item) => !existingIds.has(item.id));
          return [...trulyNew, ...updatedExisting];
        });
      }
    });
    return () => unsubscribe();
  }, [setChannels]);

  const loadRealData = useCallback(async (silent: boolean = memoryCachedChannels.length > 0) => {
    if (!silent) setIsLoading(true);
    try {
      getFilterTabs()
        .then((tabs) => setFilterTabs(formatTicketFilterTabs(tabs)))
        .catch(() => {});

      try {
        const toChannels = (list: Awaited<ReturnType<typeof getCachedThreads>>) =>
          list.filter((t) => !['ticket', 'support'].includes((t.type || '').toLowerCase())).map(mapCachedToChannelItem);
        const preMapped = toChannels(await getCachedThreads(0));
        if (preMapped.length > 0) {
          setChannels(preMapped); setTicketOffset(0); setHasMore(false);
          setIsLoading(false);
        }
        let initialSyncSafetyTimer: ReturnType<typeof setTimeout> | null = null;
        await syncThreadsDelta({
          types: 'dm,direct,group,enquiry,entity,agent',
          onInitialSyncStart: () => {
            setIsInitialSyncing(true);
            initialSyncSafetyTimer = setTimeout(() => setIsInitialSyncing(false), 20000);
          },
          onInitialSyncEnd: () => {
            if (initialSyncSafetyTimer) clearTimeout(initialSyncSafetyTimer);
            setIsInitialSyncing(false);
          },
          onDeltaSyncStart: () => setIsDeltaSyncing(true),
          onDeltaSyncEnd: () => setIsDeltaSyncing(false),
        });
        const mapped = toChannels(await getCachedThreads(0));
        if (mapped.length > 0) {
          setChannels(mapped); setTicketOffset(0); setHasMore(false);
          setIsLoading(false);
          return;
        }
      } catch (deltaErr) {
        console.warn('[Home] Delta sync fallback to direct batch load:', deltaErr);
      } finally {
        setIsInitialSyncing(false);
        setIsDeltaSyncing(false);
      }

      const channelItems: ChannelItem[] = [];
      try {
        const rawTickets = await fetchThreads({ limit: BATCH_SIZE, offset: 0, types: 'dm,direct,group,enquiry,entity,agent' });
        const tickets = Array.isArray(rawTickets) ? rawTickets : [];
        if (tickets.length > 0) {
          tickets.forEach((tkt: any) => {
            const item = mapTicketToChannelItem(tkt);
            if (readChannelIdsRef.current.has(item.id)) {
              item.unreadCount = 0;
              item.isRead = true;
            }
            channelItems.push(item);
          });
          setTicketOffset(tickets.length);
          setHasMore(tickets.length >= BATCH_SIZE);
        } else {
          setTicketOffset(0);
          setHasMore(false);
        }
      } catch (err) {
        console.warn('Real Samwad threads fetch warning:', err);
      }

      const dedupedChannels: ChannelItem[] = [];
      const directMap = new Map<string, ChannelItem>();

      for (const item of channelItems) {
        if (item.type === 'direct') {
          const explicitKey = (item.callerPhone || item.callerEmail || '').trim().toLowerCase();
          if (explicitKey) {
            if (directMap.has(explicitKey)) {
              const existingItem = directMap.get(explicitKey)!;
              if ((item.lastActivityTime || 0) > (existingItem.lastActivityTime || 0)) {
                directMap.set(explicitKey, item);
                const idx = dedupedChannels.findIndex((c) => c.id === existingItem.id);
                if (idx !== -1) {
                  dedupedChannels[idx] = item;
                }
              }
              continue;
            }
            directMap.set(explicitKey, item);
          }
        }
        dedupedChannels.push(item);
      }

      setChannels((prev) => {
        if (prev.length === 0) return dedupedChannels;
        const incomingMap = new Map(dedupedChannels.map((c) => [c.id, c]));
        const updatedExisting = prev.map((ch) => incomingMap.get(ch.id) || ch);
        const existingIds = new Set(prev.map((c) => c.id));
        const trulyNew = dedupedChannels.filter((c) => !existingIds.has(c.id));
        return [...trulyNew, ...updatedExisting];
      });

      saveCachedThreads(dedupedChannels as any, false).catch(() => {});
    } catch (err) {
      console.error('Failed to load real Samwad data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchThreads, getFilterTabs, setChannels, setFilterTabs, setTicketOffset]);

  const loadMoreTickets = useCallback(async () => {
    if (isLoadingMore || !hasMore) return;
    setIsLoadingMore(true);
    try {
      const tickets = await fetchThreads({ limit: BATCH_SIZE, offset: ticketOffset, types: 'dm,direct,group,enquiry,entity,agent' });
      if (tickets.length > 0) {
        const newItems: ChannelItem[] = tickets.map(mapTicketToChannelItem);
        setChannels((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const toAdd = newItems.filter((item) => !existingIds.has(item.id));
          const updated = [...prev, ...toAdd];
          saveCachedThreads(toAdd as any, false).catch(() => {});
          return updated;
        });
        setTicketOffset((prev) => prev + tickets.length);
        if (tickets.length < BATCH_SIZE) {
          setHasMore(false);
        }
      } else {
        setHasMore(false);
      }
    } catch (err) {
      console.warn('Failed to load more tickets batch:', err);
    } finally {
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, hasMore, ticketOffset, fetchThreads, setChannels, setTicketOffset]);

  const hasInitialLoadedRef = useRef(false);

  useEffect(() => {
    if (memoryCachedChannels.length === 0) {
      getCachedThreads(0)
        .then((cached) => {
          if (cached && cached.length > 0) {
            const mapped = cached.map(mapCachedToChannelItem);
            setChannels(mapped);
            setTicketOffset(mapped.length);
            setHasMore(true);
            setIsLoading(false);
          }
        })
        .catch(() => {});
    } else {
      setIsLoading(false);
    }

    if (hasInitialLoadedRef.current) {
      loadRealData(true).catch(() => {});
    } else {
      hasInitialLoadedRef.current = true;
      loadStaffDirectory().catch(() => {});
      loadRealData(true).catch(() => {});
    }

    const handleOnlineSync = () => {
      loadRealData(true).catch(() => {});
    };
    window.addEventListener('online', handleOnlineSync);
    return () => window.removeEventListener('online', handleOnlineSync);
  }, [loadRealData, loadStaffDirectory, setChannels, setTicketOffset]);

  const handleCreateGroup = useCallback(
    (
      groupData: { name: string; description: string; memberIds: string[]; icon?: string; color?: string },
      onSuccess?: () => void
    ) => {
      createGroupChat({ groupData, createThread, loadRealData, navigate, isDesktop, showToast })
        .then(() => {
          onSuccess?.();
        })
        .catch(() => {
          onSuccess?.();
        });
    },
    [createThread, loadRealData, navigate, isDesktop, showToast]
  );

  const handleStartDirectChat = useCallback(
    (staff: StaffMember) => {
      return startDirectChat({ staff, channels, createThread, loadRealData, navigate, isDesktop, showToast });
    },
    [channels, createThread, loadRealData, navigate, isDesktop, showToast]
  );

  const { agentBadges } = useHomeAgentBadges({
    agents,
    tenantCode,
    userEmail,
    currentUserId: currentUser.userId || '',
    currentUserName: currentUser.userName || '',
    navigate,
  });

  const filteredChannels = useHomeFilteredChannels({
    channels,
    agents,
    searchQuery,
    activeFilter,
    filterTabs,
    agentBadges,
  });

  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = useCallback(async (clearWorkspaceData = false) => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await performSamwadLogout({
        clearWorkspaceData,
        unregisterPush: unregisterPushNotifications,
      });
    } finally {
      setLoggingOut(false);
      navigate('/login');
    }
  }, [loggingOut, navigate]);

  const markChannelAsRead = useCallback(
    (channelId: string) => {
      const cleanId = channelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
      readChannelIdsRef.current.add(channelId);
      readChannelIdsRef.current.add(cleanId);

      (window as any).activeChatId = channelId;
      (window as any).activeCleanChatId = cleanId;
      (window as any).activeThreadId = cleanId;
      (window as any).activeConversationId = cleanId;

      setChannels((prev) =>
        prev.map((ch) => {
          const chClean = ch.id.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
          if (ch.id === channelId || chClean === cleanId) {
            const updated = { ...ch, unreadCount: 0, isRead: true };
            upsertCachedThread(updated as any, false).catch(() => {});
            return updated;
          }
          return ch;
        })
      );

      window.dispatchEvent(new CustomEvent('samwad_channel_read', { detail: { channelId, cleanId } }));

      markThreadAsRead(cleanId);
    },
    [markThreadAsRead, setChannels]
  );

  const handleChannelClick = useCallback(
    (channelId: string) => {
      markChannelAsRead(channelId);
      if (isDesktop) {
        selectDesktopChannelRef.current?.(channelId);
        setActiveTab('chats');
        window.dispatchEvent(new CustomEvent('samwad_focus_message_input', { detail: { channelId } }));
        return;
      }
      if (channelId.startsWith('agent-')) {
        const cleanAgentId = channelId.replace('agent-', '');
        navigate(`/samwad/agent/${cleanAgentId}`);
        return;
      }
      navigate(`/chat/${channelId}`);
    },
    [isDesktop, markChannelAsRead, navigate]
  );

  const desktopChannel = useHomeDesktopChannel({
    isDesktop,
    filteredChannels,
    staffList,
    markChannelAsRead,
    setActiveTab,
    loadRealData,
    onSelectChannel: handleChannelClick,
    hasMore,
    isLoadingMore,
    loadMoreTickets,
    activeFilter,
    searchQuery,
  });
  selectDesktopChannelRef.current = desktopChannel.setSelectedChannelId;

  const { currentUserPhoto } = useCurrentUserPhoto(staffList, userEmail);
  const desktopUserPhoto = currentUserPhoto ? resolveMediaUrl(currentUserPhoto) : '';
  const updater = useAppVersionAndUpdate();
  const outbox = useOutboxSummary();

  return {
    isInitialSyncing,
    outboxSummary: { total: outbox.total, pending: outbox.pending, failed: outbox.failed },
    isFlushingOutbox: outbox.isFlushing,
    onRetryOutbox: outbox.retryWithFeedback,
    activeFilter,
    setActiveFilter,
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    isSearching,
    setIsSearching,
    menuOpen,
    setMenuOpen,
    userEmail,
    tenantCode,
    currentUserPhoto,
    desktopUserPhoto,
    filteredChannels,
    staffList,
    filterTabs,
    isLoading,
    isDeltaSyncing,
    hasMore,
    isLoadingMore,
    visibleLimit: desktopChannel.visibleLimit,
    showBackToTop: desktopChannel.showBackToTop,
    onListScroll: desktopChannel.handleListScroll,
    onLoadMore: loadMoreTickets,
    handleLogout,
    handleChannelClick,
    markChannelAsRead,
    handleCreateGroup,
    onStartChat: handleStartDirectChat,
    refreshData: loadRealData,
    onRefreshStaff: () => loadStaffDirectory(),
    isRefreshingStaff,
    onSearchStaff: (query: string) => loadStaffDirectory(query),
    selectedChannelId: desktopChannel.selectedChannelId,
    setSelectedChannelId: desktopChannel.setSelectedChannelId,
    selectedDesktopChannel: desktopChannel.selectedDesktopChannel,
    agentRoom: desktopChannel.agentRoom,
    desktopChat: desktopChannel.desktopChat,
    ...updater,
  };
}
