import React, { useEffect, useRef } from 'react';
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react';

export interface WhatsAppChatSearchBarProps {
  variant: 'desktop' | 'mobile';
  searchQuery: string;
  isSearching: boolean;
  matchCount: number;
  activeMatchIndex: number;
  onChangeQuery: (q: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const WhatsAppChatSearchBar: React.FC<WhatsAppChatSearchBarProps> = ({
  variant,
  searchQuery,
  isSearching,
  matchCount,
  activeMatchIndex,
  onChangeQuery,
  onNext,
  onPrev,
  onClose,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      inputRef.current?.focus();
    }, 30);
    return () => clearTimeout(t);
  }, []);

  const hasQuery = searchQuery.trim().length > 0;
  const countLabel = !hasQuery
    ? ''
    : isSearching && matchCount === 0
      ? 'Searching...'
      : matchCount === 0
        ? 'No results'
        : `${activeMatchIndex + 1} of ${matchCount}`;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.stopPropagation();
      if (e.shiftKey) {
        onPrev();
      } else {
        onNext();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      e.stopPropagation();
      onNext();
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      e.stopPropagation();
      onPrev();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      onClose();
    }
  };

  const isMobile = variant === 'mobile';

  return (
    <div
      data-testid="chat-search-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: isMobile ? '6px' : '8px',
        padding: isMobile ? '8px 10px' : '8px 16px',
        backgroundColor: isMobile ? '#F0F2F5' : '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        zIndex: 19,
        flexShrink: 0,
      }}
    >
      <div
        className="searchBox wa-bounding-box"
        data-wa-bounding-box="true"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: isMobile ? '#FFFFFF' : '#F0F2F5',
          borderRadius: '8px',
          padding: isMobile ? '6px 10px' : '6px 12px',
          border: '1px solid #E2E8F0',
          minWidth: 0,
        }}
      >
        <Search size={16} color="#667781" style={{ flexShrink: 0 }} />
        <input
          ref={inputRef}
          type="text"
          className="bare-input"
          data-bare-input="true"
          data-testid="chat-search-input"
          value={searchQuery}
          onChange={(e) => onChangeQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search messages in chat..."
          aria-label="Search messages in chat"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            boxShadow: 'none',
            background: 'transparent',
            fontSize: isMobile ? '0.9rem' : '0.88rem',
            color: '#111B21',
            minWidth: 0,
          }}
        />
        {hasQuery && (
          <span
            data-testid="chat-search-count"
            style={{
              fontSize: '0.75rem',
              color: matchCount === 0 && !isSearching ? '#DC2626' : '#64748B',
              whiteSpace: 'nowrap',
              flexShrink: 0,
              fontWeight: 500,
            }}
          >
            {countLabel}
          </span>
        )}
      </div>

      <button
        type="button"
        data-testid="chat-search-prev"
        title="Previous match (newer)"
        aria-label="Previous match"
        disabled={matchCount === 0}
        onClick={onPrev}
        style={{
          background: 'none',
          border: 'none',
          padding: '6px',
          borderRadius: '50%',
          cursor: matchCount === 0 ? 'default' : 'pointer',
          opacity: matchCount === 0 ? 0.35 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#54656F',
        }}
      >
        <ChevronUp size={18} />
      </button>

      <button
        type="button"
        data-testid="chat-search-next"
        title="Next match (older)"
        aria-label="Next match"
        disabled={matchCount === 0}
        onClick={onNext}
        style={{
          background: 'none',
          border: 'none',
          padding: '6px',
          borderRadius: '50%',
          cursor: matchCount === 0 ? 'default' : 'pointer',
          opacity: matchCount === 0 ? 0.35 : 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#54656F',
        }}
      >
        <ChevronDown size={18} />
      </button>

      <button
        type="button"
        data-testid="chat-search-close"
        title="Close search"
        aria-label="Close search"
        onClick={onClose}
        style={{
          background: 'none',
          border: 'none',
          padding: '6px',
          borderRadius: '50%',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#54656F',
        }}
      >
        <X size={18} />
      </button>
    </div>
  );
};
