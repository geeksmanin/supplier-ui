import React from 'react';
import { Search, Plus, RefreshCw } from 'lucide-react';
import { HelpDeskIcon } from '@geeksman/core-ui';
import { CustomerTicketStatus } from '../../../types/customerSupport';
import { TicketListSidebarProps } from './TicketListSidebar.types';
import { CommonAssistantRow } from './CommonAssistantRow';
import { TicketListItem } from './TicketListItem';

const filterTabs: Array<{ id: 'ALL' | CustomerTicketStatus; label: string }> = [
  { id: 'ALL', label: 'All' },
  { id: 'OPEN', label: 'Open' },
  { id: 'IN_PROGRESS', label: 'In Progress' },
  { id: 'RESOLVED', label: 'Resolved' },
];

export const TicketListSidebarDesktop: React.FC<TicketListSidebarProps> = ({
  tickets,
  loading,
  activeView,
  activeTicketId,
  onSelectCommonChat,
  onSelectTicket,
  onOpenCreateCard,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  onRefresh,
  hasMore,
  onLoadMore,
  loadingMore,
  totalCount,
  style,
}) => {
  const displayTotal = totalCount !== undefined && totalCount > 0 ? totalCount : tickets.length;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        backgroundColor: '#ffffff',
        borderRight: '1px solid #e2e8f0',
        ...style,
      }}
    >
      {/* 1. Header Toolbar */}
      <div
        style={{
          padding: '12px 16px',
          borderBottom: '1px solid #f1f5f9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#f8fafc',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
            Help Desk
          </span>
          <span
            style={{
              padding: '1px 6px',
              borderRadius: '10px',
              fontSize: '11px',
              fontWeight: 700,
              backgroundColor: '#e2e8f0',
              color: '#475569',
            }}
          >
            {displayTotal}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          <button
            type="button"
            onClick={() => onRefresh()}
            title="Refresh tickets"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '6px',
              color: '#64748b',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <RefreshCw size={15} />
          </button>

          <button
            type="button"
            onClick={onOpenCreateCard}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              padding: '5px 10px',
              borderRadius: '6px',
              backgroundColor: '#008069',
              color: '#ffffff',
              border: 'none',
              fontSize: '12px',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            <Plus size={15} />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* 2. Search Bar (Above Pinned AI, matching Samwad / WhatsApp convention) */}
      <div style={{ padding: '8px 14px', borderBottom: '1px solid #f1f5f9', position: 'relative' }}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tickets or subject..."
          style={{
            width: '100%',
            padding: '7px 12px 7px 32px',
            fontSize: '12.5px',
            borderRadius: '8px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#f8fafc',
            outline: 'none',
            boxSizing: 'border-box',
            color: '#1e293b',
          }}
        />
        <Search
          size={14}
          color="#94a3b8"
          style={{ position: 'absolute', left: '24px', top: '50%', transform: 'translateY(-50%)' }}
        />
      </div>

      {/* 3. Status Filter Tabs */}
      <div
        style={{
          display: 'flex',
          gap: '4px',
          padding: '6px 14px',
          borderBottom: '1px solid #e2e8f0',
          backgroundColor: '#ffffff',
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {filterTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onStatusFilterChange(tab.id)}
              style={{
                flexShrink: 0,
                padding: '4px 10px',
                borderRadius: '6px',
                fontSize: '11.5px',
                fontWeight: isActive ? 700 : 500,
                backgroundColor: isActive ? '#e6f4ea' : 'transparent',
                color: isActive ? '#008069' : '#64748b',
                border: isActive ? '1px solid #b7ebc6' : '1px solid transparent',
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Scrollable Ticket Feed List (with pinned Help Desk Assistant at top) */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        <div style={{ position: 'sticky', top: 0, zIndex: 2 }}>
          <CommonAssistantRow
            isActive={activeView === 'COMMON_CHAT'}
            onSelect={onSelectCommonChat}
          />
        </div>
        {loading && tickets.length === 0 ? (
          <div style={{ padding: '24px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {[1, 2, 3].map((n) => (
              <div key={n} style={{ display: 'flex', gap: '10px', alignItems: 'center', opacity: 0.6 }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#e2e8f0' }} />
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                  <div style={{ width: '60%', height: '12px', borderRadius: '4px', backgroundColor: '#e2e8f0' }} />
                  <div style={{ width: '40%', height: '10px', borderRadius: '4px', backgroundColor: '#f1f5f9' }} />
                </div>
              </div>
            ))}
          </div>
        ) : tickets.length === 0 ? (
          <div style={{ padding: '36px 16px', textAlign: 'center', color: '#94a3b8', fontSize: '12.5px' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '8px' }}>
              <HelpDeskIcon size={36} />
            </div>
            No tickets found in this view. Tap <strong>New</strong> above to raise one!
          </div>
        ) : (
          <>
            {tickets.map((t) => (
              <TicketListItem
                key={t.id}
                ticket={t}
                isSelected={activeView === 'TICKET_CHAT' && activeTicketId === t.id}
                onSelect={() => onSelectTicket(t.id)}
              />
            ))}
            {hasMore && onLoadMore && (
              <div style={{ padding: '12px 14px', textAlign: 'center', borderTop: '1px solid #f1f5f9', backgroundColor: '#fcfdfd' }}>
                <button
                  type="button"
                  onClick={onLoadMore}
                  disabled={loadingMore}
                  style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#ffffff',
                    color: '#008069',
                    fontSize: '12px',
                    fontWeight: 600,
                    cursor: loadingMore ? 'wait' : 'pointer',
                    boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.2s cubic-bezier(0.25, 1, 0.5, 1)',
                  }}
                >
                  {loadingMore ? 'Loading more tickets...' : 'Load More Tickets'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
