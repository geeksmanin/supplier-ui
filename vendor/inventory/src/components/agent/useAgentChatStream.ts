import React, { useRef, useEffect, useState, useLayoutEffect, useCallback } from 'react';
import { getCurrentUser } from '@geeksman/core-ui';
import { useVariantUnitCache } from '../../hooks/useVariantUnitCache';
import { getCachedSelfAvatar } from '../../utils/stockVoucherHelpers';
import { AgentChatStreamProps } from './AgentChatStream.types';
import { useAgentChatSearch, UseAgentChatSearchResult } from './useAgentChatSearch';

export interface AgentChatStreamViewProps extends AgentChatStreamProps {
  streamContainerRef: React.RefObject<HTMLDivElement | null>;
  bottomRef: React.RefObject<HTMLDivElement | null>;
  showJumpBottom: boolean;
  unreadBelowCount: number;
  isCompactMode: boolean;
  expandedCards: Record<string, boolean>;
  toggleCompactMode: () => void;
  toggleCardExpanded: (cardId: string) => void;
  handleScroll: () => void;
  handleJumpToBottom: () => void;
  hasActions: boolean;
  variantUnitCache: Map<string, string>;
  currentUserName: string;
  cachedUserAvatar: string | null;
  chatSearch: UseAgentChatSearchResult;
  renderedHeader: React.ReactNode;
  hasInlineSearchHeader: boolean;
}

export function useAgentChatStream(props: AgentChatStreamProps): AgentChatStreamViewProps {
  const {
    messages,
    isProcessing = false,
    onStockIn,
    onStockOut,
    onStockTransfer,
    onShowLiveStock,
    productsList = [],
    selectedProduct = null,
  } = props;

  const streamContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [showJumpBottom, setShowJumpBottom] = useState(false);
  const [unreadBelowCount, setUnreadBelowCount] = useState<number>(0);
  const userScrolledUpRef = useRef<boolean>(false);
  const [isCompactMode, setIsCompactMode] = useState<boolean>(() => {
    try {
      return typeof localStorage !== 'undefined' && localStorage.getItem('agent_stock_compact_view') === 'true';
    } catch {
      return false;
    }
  });
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const currentUsr = getCurrentUser();
  const currentUserName = currentUsr?.userName || '';
  const cachedUserAvatar = getCachedSelfAvatar();

  const toggleCompactMode = useCallback(() => {
    setIsCompactMode((prev) => {
      const next = !prev;
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('agent_stock_compact_view', String(next));
        }
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const onCompactChanged = (e: Event) => {
      const detail = (e as CustomEvent<{ isCompact?: boolean }>).detail;
      if (typeof detail?.isCompact === 'boolean') {
        setIsCompactMode(detail.isCompact);
      } else {
        try {
          setIsCompactMode(localStorage.getItem('agent_stock_compact_view') === 'true');
        } catch {
          // Ignore storage errors
        }
      }
    };
    window.addEventListener('agent_stock_compact_view_changed', onCompactChanged);
    return () => window.removeEventListener('agent_stock_compact_view_changed', onCompactChanged);
  }, []);

  const toggleCardExpanded = useCallback((cardId: string) => {
    setExpandedCards((prev) => ({
      ...prev,
      [cardId]: !prev[cardId],
    }));
  }, []);

  const hasActions = Boolean(onStockIn || onStockOut || onStockTransfer || onShowLiveStock);

  const isInitialMountRef = useRef(true);
  const prevProductKeyRef = useRef<string | null>(null);
  const prevMessageCountRef = useRef(messages.length);
  const prevFirstMsgIdRef = useRef<string | null>(messages[0]?.id ? String(messages[0].id) : null);
  const prevLastMsgIdRef = useRef<string | null>(
    messages.length > 0 && messages[messages.length - 1]?.id
      ? String(messages[messages.length - 1].id)
      : null
  );
  const scrollSnapshotRef = useRef<{ scrollHeight: number; scrollTop: number }>({
    scrollHeight: 0,
    scrollTop: 0,
  });
  const wasPrependRef = useRef(false);
  const anchoredKeyRef = useRef<string | null>(null);

  const currentProductKey = selectedProduct
    ? String(selectedProduct.variant_id || (selectedProduct as any).id || '')
    : '__common_feed__';

  const instantScrollToBottom = useCallback(() => {
    if (streamContainerRef.current) {
      streamContainerRef.current.scrollTop = streamContainerRef.current.scrollHeight;
    } else {
      bottomRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, []);

  const scrollToBottom = useCallback(
    (behavior: ScrollBehavior = 'smooth') => {
      if (behavior === 'auto') {
        instantScrollToBottom();
        return;
      }
      if (streamContainerRef.current) {
        streamContainerRef.current.scrollTo({
          top: streamContainerRef.current.scrollHeight,
          behavior: 'smooth',
        });
      } else {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }
    },
    [instantScrollToBottom],
  );

  useLayoutEffect(() => {
    const isProductSwitch = prevProductKeyRef.current !== currentProductKey;
    const isFirstArrival = anchoredKeyRef.current !== currentProductKey && messages.length > 0;
    const firstId = messages[0]?.id ? String(messages[0].id) : null;
    const lastId =
      messages.length > 0 && messages[messages.length - 1]?.id
        ? String(messages[messages.length - 1].id)
        : null;

    const isPrepend =
      !isInitialMountRef.current &&
      !isProductSwitch &&
      !isFirstArrival &&
      prevFirstMsgIdRef.current !== null &&
      firstId !== null &&
      firstId !== prevFirstMsgIdRef.current &&
      lastId !== null &&
      lastId === prevLastMsgIdRef.current &&
      messages.length > prevMessageCountRef.current;

    wasPrependRef.current = isPrepend;

    if (isInitialMountRef.current || isProductSwitch || isFirstArrival) {
      instantScrollToBottom();
    } else if (isPrepend && streamContainerRef.current) {
      const el = streamContainerRef.current;
      const delta = el.scrollHeight - scrollSnapshotRef.current.scrollHeight;
      if (delta > 0) {
        el.scrollTop = scrollSnapshotRef.current.scrollTop + delta;
      }
    }

    prevFirstMsgIdRef.current = firstId;
    prevLastMsgIdRef.current = lastId;
    if (streamContainerRef.current) {
      scrollSnapshotRef.current = {
        scrollHeight: streamContainerRef.current.scrollHeight,
        scrollTop: streamContainerRef.current.scrollTop,
      };
    }
  }, [currentProductKey, messages, instantScrollToBottom]);

  useEffect(() => {
    const isProductSwitch = prevProductKeyRef.current !== currentProductKey;
    const isFirstMessageArrival = anchoredKeyRef.current !== currentProductKey && messages.length > 0;
    prevProductKeyRef.current = currentProductKey;

    if (isInitialMountRef.current || isProductSwitch || isFirstMessageArrival) {
      isInitialMountRef.current = false;
      if (messages.length > 0) {
        anchoredKeyRef.current = currentProductKey;
      }
      prevMessageCountRef.current = messages.length;
      instantScrollToBottom();
      const raf = requestAnimationFrame(instantScrollToBottom);
      const t1 = setTimeout(instantScrollToBottom, 40);
      const t2 = setTimeout(instantScrollToBottom, 120);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }

    if (wasPrependRef.current) {
      wasPrependRef.current = false;
      prevMessageCountRef.current = messages.length;
      return;
    }

    const newMessagesAdded = messages.length > prevMessageCountRef.current;
    const countDiff = messages.length - prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    const lastMsg = messages[messages.length - 1];
    const isInteractiveCard = Boolean(
      lastMsg &&
        (lastMsg.type === 'ephemeral_stock_operation' ||
          lastMsg.type === 'ephemeral_settings' ||
          lastMsg.type === 'ephemeral_live_stock'),
    );

    if (isInteractiveCard) {
      scrollToBottom('smooth');
      const timer = setTimeout(() => scrollToBottom('smooth'), 50);
      userScrolledUpRef.current = false;
      setUnreadBelowCount(0);
      return () => clearTimeout(timer);
    }

    if (newMessagesAdded) {
      if (userScrolledUpRef.current) {
        setUnreadBelowCount((c) => c + countDiff);
      } else {
        scrollToBottom('smooth');
        const timer = setTimeout(() => scrollToBottom('smooth'), 60);
        return () => clearTimeout(timer);
      }
    }
  }, [messages.length, currentProductKey, isProcessing, instantScrollToBottom, scrollToBottom]);

  const { variantUnitCache } = useVariantUnitCache(messages, productsList);

  const chatSearch = useAgentChatSearch({
    streamKey: currentProductKey,
    messages,
    streamContainerRef,
  });

  const hasInlineSearchHeader = typeof props.header === 'function';
  const renderedHeader: React.ReactNode =
    typeof props.header === 'function'
      ? props.header({
          isSearchOpen: chatSearch.isSearchOpen,
          toggleSearch: chatSearch.toggleSearch,
        })
      : props.header;

  const handleScroll = useCallback(() => {
    if (!streamContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = streamContainerRef.current;
    scrollSnapshotRef.current = { scrollHeight, scrollTop };
    const distanceToBottom = scrollHeight - scrollTop - clientHeight;
    const isScrolledUp = distanceToBottom > 150;
    userScrolledUpRef.current = isScrolledUp;
    setShowJumpBottom(isScrolledUp);
    if (!isScrolledUp) {
      setUnreadBelowCount(0);
    }
  }, []);

  const handleJumpToBottom = useCallback(() => {
    userScrolledUpRef.current = false;
    setUnreadBelowCount(0);
    scrollToBottom('smooth');
  }, [scrollToBottom]);

  return {
    ...props,
    streamContainerRef,
    bottomRef,
    showJumpBottom,
    unreadBelowCount,
    isCompactMode,
    expandedCards,
    toggleCompactMode,
    toggleCardExpanded,
    handleScroll,
    handleJumpToBottom,
    hasActions,
    variantUnitCache,
    currentUserName,
    cachedUserAvatar,
    chatSearch,
    renderedHeader,
    hasInlineSearchHeader,
  };
}
