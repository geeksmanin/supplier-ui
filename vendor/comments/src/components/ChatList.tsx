import React from 'react';
import { Search, MessageSquare, X } from 'lucide-react';

export interface ChatListItem {
  id: string;
  title: string;
  subtitle?: string;
  avatarInitials?: string;
  updatedAt?: string | Date;
  unreadCount?: number;
  badge?: {
    text: string;
    bg?: string;
    color?: string;
    border?: string;
  };
  rawItem?: any;
}

export interface ChatListProps {
  items: ChatListItem[];
  selectedId: string | null;
  onSelect: (item: ChatListItem) => void;
  loading?: boolean;
  searchPlaceholder?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  showHeader?: boolean;
  title?: string;
  renderItem?: (item: ChatListItem, isSelected: boolean) => React.ReactNode;
}

export const ChatList: React.FC<ChatListProps> = ({
  items,
  selectedId,
  onSelect,
  loading = false,
  searchPlaceholder = 'Search chats...',
  searchQuery = '',
  onSearchChange,
  showHeader = true,
  title = 'Chats',
  renderItem
}) => {
  if (loading) {
    return <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem', fontFamily: 'sans-serif' }}>Loading chats...</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', fontFamily: '"Outfit", "Inter", sans-serif' }}>
      {showHeader && (
        <div style={{ padding: '1.25rem', borderBottom: '1px solid #e2e8f0', flexShrink: 0 }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 900, margin: 0, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={20} style={{ color: 'var(--primary, #10b981)' }} />
            {title}
          </h2>
          {onSearchChange && (
            <div style={{ position: 'relative', marginTop: '0.85rem', display: 'flex', alignItems: 'center' }}>
              <Search style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} size={16} />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                style={{
                  width: '100%',
                  padding: searchQuery ? '0.6rem 2rem 0.6rem 2.25rem' : '0.6rem 0.85rem 0.6rem 2.25rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e2e8f0',
                  fontSize: '0.85rem',
                  outline: 'none',
                  boxSizing: 'border-box'
                }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  style={{
                    position: 'absolute',
                    right: '0.65rem',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    padding: '2px',
                    cursor: 'pointer',
                    color: '#94a3b8',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  title="Clear search"
                  aria-label="Clear search"
                  className="clear-search-btn"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          )}
        </div>
      )}

      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '2px', padding: '0.5rem 0' }}>
        {items.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.85rem' }}>No chats found.</div>
        ) : (
          items.map((item) => {
            const isSelected = selectedId === item.id;

            if (renderItem) {
              return (
                <div key={item.id} onClick={() => onSelect(item)}>
                  {renderItem(item, isSelected)}
                </div>
              );
            }

            const initials = item.avatarInitials || (item.title || 'CH').substring(0, 2).toUpperCase();
            const dateStr = item.updatedAt
              ? new Date(item.updatedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })
              : '';

            return (
              <div
                key={item.id}
                onClick={() => onSelect(item)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '0.85rem 1.25rem',
                  cursor: 'pointer',
                  backgroundColor: isSelected ? 'var(--chat-list-selected-bg, rgba(16, 185, 129, 0.05))' : '#ffffff',
                  borderLeft: isSelected ? 'var(--chat-list-selected-border, 4px solid #10b981)' : '4px solid transparent',
                  transition: 'all 0.15s ease',
                  textAlign: 'left'
                }}
              >
                <div style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  backgroundColor: isSelected ? 'var(--chat-list-selected-avatar-bg, #10b981)' : '#f1f5f9',
                  color: isSelected ? '#ffffff' : '#475569',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 800,
                  fontSize: '0.85rem',
                  marginRight: '0.75rem',
                  flexShrink: 0
                }}>
                  {initials}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.2rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', overflow: 'hidden', flex: 1, marginRight: '0.5rem' }}>
                      <h4 style={{
                        margin: 0,
                        fontSize: '0.9rem',
                        fontWeight: 800,
                        color: isSelected ? 'var(--chat-list-selected-text, #10b981)' : '#1e293b',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {item.title}
                      </h4>
                      {item.badge && (
                        <span style={{
                          fontSize: '0.62rem',
                          fontWeight: 800,
                          padding: '0.1rem 0.4rem',
                          borderRadius: '4px',
                          backgroundColor: item.badge.bg || '#dcfce7',
                          color: item.badge.color || '#15803d',
                          border: item.badge.border || '1px solid #bbf7d0',
                          flexShrink: 0
                        }}>
                          {item.badge.text}
                        </span>
                      )}
                    </div>
                    {dateStr && (
                      <span style={{ fontSize: '0.7rem', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                        {dateStr}
                      </span>
                    )}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    {item.subtitle && (
                      <p style={{
                        margin: 0,
                        fontSize: '0.8rem',
                        color: '#64748b',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}>
                        {item.subtitle}
                      </p>
                    )}
                    {item.unreadCount !== undefined && item.unreadCount > 0 && (
                      <span style={{
                        backgroundColor: '#ef4444',
                        color: '#ffffff',
                        fontSize: '0.7rem',
                        fontWeight: 900,
                        borderRadius: '10px',
                        padding: '2px 6px',
                        minWidth: '16px',
                        textAlign: 'center',
                        lineHeight: 1,
                        marginLeft: 'auto'
                      }}>
                        {item.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
