import React from 'react';
import { Search, RefreshCw, X, Ticket as TicketIcon } from 'lucide-react';
import { TicketThreadItem, TicketScopeFilter } from '../hooks/useTicketThreads';
import { StaffTicketCard } from './StaffTicketCard';
import './TaskAgent.css';

interface FilterPillOption {
  key: TicketScopeFilter;
  label: string;
}

interface StaffTicketListPaneProps {
  threads: TicketThreadItem[];
  selectedId?: string;
  fullWidth?: boolean;
  searchPlaceholder: string;
  emptyTitle: string;
  isLoading: boolean;
  isLoadingMore: boolean;
  hasMore: boolean;
  totalCount: number;
  search: string;
  onSearchChange: (val: string) => void;
  filterPills: FilterPillOption[];
  activeFilter: TicketScopeFilter;
  onFilterChange: (k: TicketScopeFilter) => void;
  onRefresh: () => void;
  onLoadMore: () => void;
  onSelectThread: (thread: TicketThreadItem) => void;
}

export const StaffTicketListPane: React.FC<StaffTicketListPaneProps> = ({
  threads,
  selectedId,
  fullWidth = false,
  searchPlaceholder,
  emptyTitle,
  isLoading,
  isLoadingMore,
  hasMore,
  totalCount,
  search,
  onSearchChange,
  filterPills,
  activeFilter,
  onFilterChange,
  onRefresh,
  onLoadMore,
  onSelectThread,
}) => (
  <div
    data-testid="staff-ticket-queue-pane"
    className="task-agent-left-pane"
    style={fullWidth ? { width: '100%', minWidth: 0, borderRight: 'none' } : undefined}
  >
    <div className="task-agent-toolbar">
      <div className="task-agent-search-box">
        <Search size={15} />
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="task-agent-search-input"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
          >
            <X size={14} />
          </button>
        )}
      </div>
      <button
        type="button"
        onClick={onRefresh}
        title="Refresh Tickets"
        className="task-agent-icon-btn"
      >
        <RefreshCw size={15} />
      </button>
    </div>

    <div className="task-agent-filter-row">
      {filterPills.map((pill) => (
        <button
          key={pill.key}
          type="button"
          onClick={() => onFilterChange(pill.key)}
          className={`task-agent-pill ${activeFilter === pill.key ? 'active' : ''}`}
        >
          {pill.label}
        </button>
      ))}
    </div>

    <div style={{ flex: 1, overflowY: 'auto' }}>
      {isLoading && threads.length === 0 ? (
        <div aria-label="Loading tickets">
          <div className="task-skeleton-card" />
          <div className="task-skeleton-card" />
          <div className="task-skeleton-card" />
        </div>
      ) : threads.length === 0 ? (
        <div
          style={{
            padding: '32px 20px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            color: 'var(--text-muted, #64748B)',
          }}
        >
          <TicketIcon size={40} />
          <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text-primary, #334155)' }}>
            {emptyTitle}
          </div>
          <div style={{ fontSize: 12 }}>
            {search ? `No tickets matching "${search}"` : 'All helpdesk queues are clear!'}
          </div>
        </div>
      ) : (
        <>
          {threads.map((thread) => (
            <StaffTicketCard
              key={thread.id}
              thread={thread}
              isSelected={Boolean(selectedId && selectedId === thread.id)}
              onSelect={onSelectThread}
            />
          ))}

          {hasMore && (
            <div style={{ padding: '10px 12px', textAlign: 'center' }}>
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                className="task-agent-secondary-btn"
                style={{ width: '100%', justifyContent: 'center' }}
              >
                {isLoadingMore
                  ? 'Loading more...'
                  : `Load More (${threads.length} of ${totalCount})`}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  </div>
);
