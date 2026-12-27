import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { AgentChatMessage } from './AgentChatStream.types';

export interface UseAgentChatSearchOptions {
  streamKey: string;
  messages: AgentChatMessage[];
  streamContainerRef: React.RefObject<HTMLDivElement | null>;
}

export interface UseAgentChatSearchResult {
  isSearchOpen: boolean;
  searchQuery: string;
  matches: AgentChatMessage[];
  matchIdSet: Set<string>;
  activeMatchIndex: number;
  activeMatchId: string | null;
  openSearch: () => void;
  closeSearch: () => void;
  toggleSearch: () => void;
  setSearchQuery: (q: string) => void;
  goNext: () => void;
  goPrev: () => void;
}

function getSearchableText(msg: AgentChatMessage): string {
  const meta = msg.metadata || {};
  const parts = [
    msg.content,
    msg.text,
    msg.narration,
    msg.voucher_number,
    msg.item_name,
    msg.sku_code,
    msg.reference_number,
    msg.batch_code,
    msg.recorded_by,
    msg.sender_name,
    msg.location_name,
    msg.destination_location_name,
    msg.operation,
    meta.narration,
    meta.voucher_number,
    meta.item_name,
    meta.sku_code,
    meta.reference_number,
    meta.batch_code,
  ];
  return parts
    .filter((p) => p !== undefined && p !== null && String(p).trim() !== '')
    .map((p) => String(p).toLowerCase())
    .join(' ');
}

export function useAgentChatSearch({
  streamKey,
  messages,
  streamContainerRef,
}: UseAgentChatSearchOptions): UseAgentChatSearchResult {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMatchIndex, setActiveMatchIndex] = useState(0);

  // Reset search when switching between Common Feed and Product streams
  useEffect(() => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setActiveMatchIndex(0);
  }, [streamKey]);

  const trimmedQuery = searchQuery.trim().toLowerCase();

  // Matches ordered newest-first
  const matches = useMemo(() => {
    if (!trimmedQuery) return [];
    const found: AgentChatMessage[] = [];
    for (let i = messages.length - 1; i >= 0; i--) {
      const m = messages[i];
      if (!m || m.id === undefined || m.id === null) continue;
      if (typeof m.type === 'string' && m.type.startsWith('ephemeral_')) continue;
      if (getSearchableText(m).includes(trimmedQuery)) {
        found.push(m);
      }
    }
    return found;
  }, [messages, trimmedQuery]);

  const matchIdSet = useMemo(() => {
    const set = new Set<string>();
    for (const m of matches) {
      if (m.id !== undefined && m.id !== null) {
        set.add(String(m.id));
      }
    }
    return set;
  }, [matches]);

  const activeMatchId =
    matches.length > 0 && matches[activeMatchIndex]
      ? String(matches[activeMatchIndex].id)
      : null;

  const scrollToMessage = useCallback(
    (msgId: string | null) => {
      if (!msgId || !streamContainerRef.current) return;
      const escaped = typeof CSS !== 'undefined' && CSS.escape ? CSS.escape(msgId) : msgId.replace(/"/g, '\\"');
      const el = streamContainerRef.current.querySelector(`[data-agent-msg-id="${escaped}"]`);
      if (el && typeof (el as HTMLElement).scrollIntoView === 'function') {
        (el as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    },
    [streamContainerRef]
  );

  // Reset active index and scroll to newest match when query changes
  useEffect(() => {
    if (!isSearchOpen || !trimmedQuery || matches.length === 0) {
      setActiveMatchIndex(0);
      return;
    }
    setActiveMatchIndex(0);
    const id = String(matches[0].id);
    const t = setTimeout(() => scrollToMessage(id), 30);
    return () => clearTimeout(t);
  }, [isSearchOpen, trimmedQuery, matches, scrollToMessage]);

  const goNext = useCallback(() => {
    if (matches.length === 0) return;
    setActiveMatchIndex((prev) => {
      const next = (prev + 1) % matches.length;
      scrollToMessage(String(matches[next].id));
      return next;
    });
  }, [matches, scrollToMessage]);

  const goPrev = useCallback(() => {
    if (matches.length === 0) return;
    setActiveMatchIndex((prev) => {
      const next = (prev - 1 + matches.length) % matches.length;
      scrollToMessage(String(matches[next].id));
      return next;
    });
  }, [matches, scrollToMessage]);

  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => {
    setIsSearchOpen(false);
    setSearchQuery('');
    setActiveMatchIndex(0);
  }, []);
  const toggleSearch = useCallback(() => {
    setIsSearchOpen((prev) => {
      if (prev) {
        setSearchQuery('');
        setActiveMatchIndex(0);
        return false;
      }
      return true;
    });
  }, []);

  return {
    isSearchOpen,
    searchQuery,
    matches,
    matchIdSet,
    activeMatchIndex,
    activeMatchId,
    openSearch,
    closeSearch,
    toggleSearch,
    setSearchQuery,
    goNext,
    goPrev,
  };
}
