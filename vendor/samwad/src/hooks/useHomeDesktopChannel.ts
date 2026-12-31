import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { StaffMember } from '@geeksman/comments';
import { ChannelItem } from '../types/chat';
import { useAgentRoom } from './useAgentRoom';
import { useChatController } from './useChatController';
import { staffDirectoryMap } from '../pages/homeChannelMappers';
import { getCachedThreadById } from '../store/samwadStore';

export function readInitialChannelFromUrl(): string | null {
  try {
    const hash = window.location.hash || '';
    const queryIdx = hash.indexOf('?');
    if (queryIdx >= 0) {
      const params = new URLSearchParams(hash.slice(queryIdx));
      const ch = params.get('channel');
      if (ch) return ch;
    }
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get('channel') || null;
  } catch {
    return null;
  }
}

export interface UseHomeDesktopChannelOptions {
  isDesktop: boolean;
  filteredChannels: ChannelItem[];
  staffList: StaffMember[];
  markChannelAsRead: (channelId: string) => void;
  setActiveTab: (val: 'chats' | 'agents' | 'orders' | 'directory' | 'settings') => void;
  loadRealData: (silent?: boolean) => Promise<void>;
  onSelectChannel: (channelId: string) => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  loadMoreTickets: () => Promise<void>;
  activeFilter: string;
  searchQuery: string;
}

export function useHomeDesktopChannel({
  isDesktop,
  filteredChannels,
  staffList,
  markChannelAsRead,
  setActiveTab,
  loadRealData,
  onSelectChannel,
  hasMore,
  isLoadingMore,
  loadMoreTickets,
  activeFilter,
  searchQuery,
}: UseHomeDesktopChannelOptions) {
  const location = useLocation();
  const [selectedChannelId, setSelectedChannelId] = useState<string | null>(() =>
    isDesktop ? readInitialChannelFromUrl() : null
  );
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(40);

  useEffect(() => {
    setVisibleLimit(40);
  }, [activeFilter, searchQuery]);

  const selectedChannelIdRef = useRef<string | null>(selectedChannelId);
  selectedChannelIdRef.current = selectedChannelId;

  useEffect(() => {
    if (!isDesktop) return;
    const ch = readInitialChannelFromUrl();
    if (ch && ch !== selectedChannelIdRef.current) {
      setSelectedChannelId(ch);
      setActiveTab('chats');
    }
  }, [isDesktop, location.search, location.hash, setActiveTab]);

  useEffect(() => {
    if (!isDesktop) return;
    if (selectedChannelId) {
      const cleanId = selectedChannelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
      const hash = window.location.hash || '#/';
      const baseHash = hash.split('?')[0];
      window.history.replaceState(null, '', `${baseHash}?channel=${encodeURIComponent(selectedChannelId)}`);
      (window as any).activeChatId = selectedChannelId;
      (window as any).activeCleanChatId = cleanId;
      (window as any).activeThreadId = cleanId;
      (window as any).activeConversationId = cleanId;
      markChannelAsRead(selectedChannelId);
    } else {
      const hash = window.location.hash || '#/';
      const baseHash = hash.split('?')[0];
      if (hash.includes('?channel=')) {
        window.history.replaceState(null, '', baseHash);
      }
      (window as any).activeChatId = null;
      (window as any).activeCleanChatId = null;
      (window as any).activeThreadId = null;
      (window as any).activeConversationId = null;
    }
    return () => {
      (window as any).activeChatId = null;
      (window as any).activeCleanChatId = null;
      (window as any).activeThreadId = null;
      (window as any).activeConversationId = null;
    };
  }, [isDesktop, selectedChannelId, markChannelAsRead]);

  const selectedAgentId = useMemo(() => {
    if (!isDesktop || !selectedChannelId) return undefined;
    if (selectedChannelId.startsWith('agent-') || selectedChannelId.startsWith('thr-agent-')) {
      return selectedChannelId;
    }
    const matched = filteredChannels.find((c) => c.id === selectedChannelId);
    if (matched && (matched.isAgent || matched.id.startsWith('agent-') || matched.id.startsWith('thr-agent-'))) {
      return matched.id;
    }
    return undefined;
  }, [isDesktop, selectedChannelId, filteredChannels]);

  const agentRoom = useAgentRoom(selectedAgentId);
  const [cachedFallbackChannel, setCachedFallbackChannel] = useState<ChannelItem | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!isDesktop || !selectedChannelId) {
      setCachedFallbackChannel(null);
      return;
    }
    if (filteredChannels.some((c) => c.id === selectedChannelId)) {
      setCachedFallbackChannel(null);
      return;
    }
    const cleanId = selectedChannelId.replace(/^(tkt|ord|po|room|ticket|thr)-/, '');
    Promise.all([
      getCachedThreadById(selectedChannelId),
      getCachedThreadById(cleanId),
      getCachedThreadById(`thr-${cleanId}`),
    ])
      .then(([a, b, c]) => {
        if (cancelled) return;
        const hit = a || b || c;
        if (!hit) {
          setCachedFallbackChannel(null);
          return;
        }
        setCachedFallbackChannel({
          id: selectedChannelId,
          type: (hit.type as ChannelItem['type']) || 'group',
          title: hit.title || 'Team Conversation',
          subtitle: hit.subtitle || 'offline',
          timestamp: hit.timestamp || '',
          avatarText: hit.avatarText || '👥',
          avatarBg: hit.avatarBg || '#DCFCE7',
        });
      })
      .catch(() => {
        if (!cancelled) setCachedFallbackChannel(null);
      });
    return () => {
      cancelled = true;
    };
  }, [isDesktop, selectedChannelId, filteredChannels]);

  const selectedDesktopChannel = useMemo(() => {
    if (!isDesktop || !selectedChannelId) return null;
    return (
      filteredChannels.find((c) => c.id === selectedChannelId) ||
      cachedFallbackChannel ||
      ({
        id: selectedChannelId,
        type: 'direct',
        title: 'Chat Conversation',
        subtitle: 'online',
        timestamp: '',
        avatarText: '💬',
        avatarBg: '#E0F2FE',
      } as ChannelItem)
    );
  }, [isDesktop, selectedChannelId, filteredChannels, cachedFallbackChannel]);

  const desktopChat = useChatController({
    channelId: isDesktop && selectedChannelId && !selectedAgentId ? selectedChannelId : null,
    onExit: () => setSelectedChannelId(null),
    onBack: () => setSelectedChannelId(null),
    onSelectMember: (memberId) => onSelectChannel(memberId),
    markChannelAsRead,
    refreshData: loadRealData,
    staffList,
    staffDirectoryMap,
  });

  const handleListScroll = useCallback(
    (el: HTMLElement) => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      setShowBackToTop(scrollTop > 200);
      if (scrollTop + clientHeight >= scrollHeight - 300) {
        setVisibleLimit((prev) => Math.min(prev + 30, filteredChannels.length));
        if (hasMore && !isLoadingMore && visibleLimit >= filteredChannels.length - 20) {
          loadMoreTickets();
        }
      }
    },
    [filteredChannels.length, hasMore, isLoadingMore, visibleLimit, loadMoreTickets]
  );

  return {
    selectedChannelId,
    setSelectedChannelId,
    selectedDesktopChannel,
    agentRoom,
    desktopChat,
    showBackToTop,
    visibleLimit,
    handleListScroll,
  };
}
