import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { WhatsAppMessageProps } from './WhatsAppMessageBubble.types';
import { scrollToAndFlashMessage } from './messageBubbleHelpers';

export interface UseChatSearchOptions {
  channelId: string;
  messages: WhatsAppMessageProps[];
  onSearchMessages?: (query: string) => Promise<WhatsAppMessageProps[]>;
  onEnsureMessageVisible?: (message: WhatsAppMessageProps) => Promise<boolean> | boolean;
}

export interface UseChatSearchResult {
  isSearchOpen: boolean;
  searchQuery: string;
  isSearching: boolean;
  matches: WhatsAppMessageProps[];
  activeMatchIndex: number;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  setSearchQuery: (q: string) => void;
  goNext: () => void;
  goPrev: () => void;
  jumpToMatch: (index: number) => void;
}

function getMessageTimestampMs(msg: WhatsAppMessageProps): number {
  if (typeof msg._createdAt === 'number' && msg._createdAt > 0) return msg._createdAt;
  const raw = msg.createdAt ?? msg.created_at;
  if (typeof raw === 'number') return raw;
  if (raw instanceof Date) return raw.getTime();
  if (typeof raw === 'string' && raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return 0;
}

export function useChatSearch({
  channelId,
  messages,
  onSearchMessages,
  onEnsureMessageVisible,
}: UseChatSearchOptions): UseChatSearchResult {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [externalMatches, setExternalMatches] = useState<WhatsAppMessageProps[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);
  const searchSeqRef = useRef(0);
  const onSearchMessagesRef = useRef(onSearchMessages);
  onSearchMessagesRef.current = onSearchMessages;
  const onEnsureMessageVisibleRef = useRef(onEnsureMessageVisible);
  onEnsureMessageVisibleRef.current = onEnsureMessageVisible;

  // Reset search state when switching channels
  useEffect(() => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setExternalMatches([]);
    setIsSearching(false);
    setActiveMatchIndex(0);
  }, [channelId]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // In-memory matches ordered newest-first
  const inMemoryMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    const found: WhatsAppMessageProps[] = [];
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (!m || !m.id) continue;
      const content = String(m.content || '').toLowerCase();
      const sender = String(m.senderName || '').toLowerCase();
      if (content.includes(trimmedQuery) || sender.includes(trimmedQuery)) {
        found.push(m);
      }
    }
    return found;
  }, [messages, trimmedQuery]);

  // Optional external SQLite FTS / backend search
  useEffect(() => {
    const searchFn = onSearchMessagesRef.current;
    if (!isSearchOpen || !trimmedQuery || !searchFn) {
      setExternalMatches([]);
      setIsSearching(false);
      return;
    }

    const seq = ++searchSeqRef.current;
    setIsSearching(true);
    const timer = setTimeout(async () => {
      try {
        const timeoutPromise = new Promise<WhatsAppMessageProps[]>((resolve) =>
          setTimeout(() => resolve([]), 2500)
        );
        const res = await Promise.race([searchFn(searchQuery.trim()), timeoutPromise]);
        if (searchSeqRef.current !== seq) return;
        setExternalMatches(Array.isArray(res) ? res : []);
      } catch {
        if (searchSeqRef.current === seq) {
          setExternalMatches([]);
        }
      } finally {
        if (searchSeqRef.current === seq) {
          setIsSearching(false);
        }
      }
    }, 150);

    return () => clearTimeout(timer);
  }, [isSearchOpen, trimmedQuery, searchQuery]);

  // Merge in-memory and external SQLite FTS matches, deduplicated and sorted newest-first
  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    if (externalMatches.length === 0) return inMemoryMatches;

    const seen = new Set<string>();
    const combined: WhatsAppMessageProps[] = [];
    for (const m of inMemoryMatches) {
      const id = String(m.id);
      if (!seen.has(id)) {
        seen.add(id);
        combined.push(m);
      }
    }
    for (const m of externalMatches) {
      if (!m || !m.id) continue;
      const id = String(m.id);
      if (!seen.has(id)) {
        seen.add(id);
        combined.push(m);
      }
    }
    combined.sort((a, b) => getMessageTimestampMs(b) - getMessageTimestampMs(a));
    return combined;
  }, [trimmedQuery, inMemoryMatches, externalMatches]);

  const scrollToMessage = useCallback(async (msg: WhatsAppMessageProps | undefined) => {
    if (!msg?.id) return;
    if (scrollToAndFlashMessage(String(msg.id))) return;
    const ensureFn = onEnsureMessageVisibleRef.current;
    if (ensureFn) {
      const ok = await ensureFn(msg);
      if (ok) {
        setTimeout(() => {
          scrollToAndFlashMessage(String(msg.id));
        }, 80);
      }
    }
  }, []);

  // Clamp/reset active index and jump to first match when matches list changes
  useEffect(() => {
    if (!isSearchOpen || matches.length === 0) {
      setActiveMatchIndex(0);
      return;
    }
    setActiveMatchIndex(0);
    void scrollToMessage(matches[0]);
  }, [isSearchOpen, trimmedQuery, matches.length, scrollToMessage]);

  const jumpToMatch = useCallback(
    (index: number) => {
      if (matches.length === 0) return;
      const wrapped = ((index % matches.length) + matches.length) % matches.length;
      setActiveMatchIndex(wrapped);
      void scrollToMessage(matches[wrapped]);
    },
    [matches, scrollToMessage]
  );

  const goNext = useCallback(() => {
    jumpToMatch(activeMatchIndex + 1);
  }, [activeMatchIndex, jumpToMatch]);

  const goPrev = useCallback(() => {
    jumpToMatch(activeMatchIndex - 1);
  }, [activeMatchIndex, jumpToMatch]);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setExternalMatches([]);
    setActiveMatchIndex(0);
  }, []);
  const toggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => {
      if (prev) {
        setSearchQuery('');
        setExternalMatches([]);
        setActiveMatchIndex(0);
        return false;
      }
      return true;
    });
  }, []);

  return {
    isSearchOpen,
    searchQuery,
    isSearching,
    matches,
    activeMatchIndex,
    openSearch,
    closeSearch,
    toggleSearch,
    setSearchQuery,
    goNext,
    goPrev,
    jumpToMatch,
  };
}
