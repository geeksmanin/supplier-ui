import React, { useEffect, useRef } from 'react';
import { Search, ChevronUp, ChevronDown, X } from 'lucide-react';

export interface AgentChatSearchBarProps {
  variant: 'desktop' | 'mobile';
  searchQuery: string;
  matchCount: number;
  activeMatchIndex: number;
  onChangeQuery: (q: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export const AgentChatSearchBar: React.FC<AgentChatSearchBarProps> = ({
  variant,
  searchQuery,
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
      data-testid="agent-stock-chat-search-bar"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: isMobile ? 6 : 8,
        padding: isMobile ? '8px 10px' : '8px 16px',
        backgroundColor: isMobile ? '#F0F2F5' : '#FFFFFF',
        borderBottom: '1px solid #E2E8F0',
        zIndex: 19,
        flexShrink: 0,
      }}
    >
      <div
        className="stock-search-wrap bounding-box"
        data-bounding-box="true"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          backgroundColor: isMobile ? '#FFFFFF' : '#F0F2F5',
          borderRadius: 8,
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
          data-testid="agent-stock-chat-search-input"
          value={searchQuery}
          onChange={(e) => onChangeQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search messages, remarks, vouchers..."
          aria-label="Search messages in Agent Stock"
          style={{
            flex: 1,
            border: 'none',
            outline: 'none',
            boxShadow: 'none',
            background: 'transparent',
            fontSize: isMobile ? 14 : 13,
            color: '#111B21',
            minWidth: 0,
          }}
        />
        {hasQuery && (
          <span
            data-testid="agent-stock-chat-search-count"
            style={{
              fontSize: 12,
              color: matchCount === 0 ? '#DC2626' : '#64748B',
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
        data-testid="agent-stock-chat-search-prev"
        title="Previous match (newer)"
        aria-label="Previous match"
        disabled={matchCount === 0}
        onClick={onPrev}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          color: matchCount === 0 ? '#CBD5E1' : '#334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: matchCount === 0 ? 'default' : 'pointer',
          flexShrink: 0,
        }}
      >
        <ChevronUp size={16} />
      </button>

      <button
        type="button"
        data-testid="agent-stock-chat-search-next"
        title="Next match (older)"
        aria-label="Next match"
        disabled={matchCount === 0}
        onClick={onNext}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          color: matchCount === 0 ? '#CBD5E1' : '#334155',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: matchCount === 0 ? 'default' : 'pointer',
          flexShrink: 0,
        }}
      >
        <ChevronDown size={16} />
      </button>

      <button
        type="button"
        data-testid="agent-stock-chat-search-close"
        title="Close message search (Esc)"
        aria-label="Close message search"
        onClick={onClose}
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          border: '1px solid #E2E8F0',
          backgroundColor: '#FFFFFF',
          color: '#64748B',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        <X size={16} />
      </button>
    </div>
  );
};
