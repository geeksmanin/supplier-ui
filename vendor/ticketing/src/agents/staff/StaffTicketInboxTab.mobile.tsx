import React from 'react';
import { TicketScopeFilter } from '../hooks/useTicketThreads';
import { StaffTicketInboxTabViewProps } from '../hooks/useStaffTicketInboxTab';
import { StaffTicketListPane } from './StaffTicketListPane';

const FILTER_PILLS: { key: TicketScopeFilter; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'assigned_to_me', label: 'My Tickets' },
  { key: 'urgent', label: 'Urgent' },
  { key: 'visit_required', label: 'Visit Required' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'all', label: 'All' },
];

export const StaffTicketInboxTabMobile: React.FC<StaffTicketInboxTabViewProps> = ({
  threads,
  loading,
  loadingMore,
  hasMore,
  totalCount,
  activeFilter,
  setActiveFilter,
  search,
  setSearch,
  loadMore,
  refreshThreads,
  handleOpenChatForThread,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      width: '100%',
      backgroundColor: '#FFFFFF',
      overflow: 'hidden',
    }}
  >
    <StaffTicketListPane
      threads={threads}
      fullWidth={true}
      searchPlaceholder="Search support tickets..."
      emptyTitle="No support tickets found"
      isLoading={loading}
      isLoadingMore={loadingMore}
      hasMore={hasMore}
      totalCount={totalCount}
      search={search}
      onSearchChange={setSearch}
      filterPills={FILTER_PILLS}
      activeFilter={activeFilter}
      onFilterChange={setActiveFilter}
      onRefresh={refreshThreads}
      onLoadMore={loadMore}
      onSelectThread={(thread) => handleOpenChatForThread(thread)}
    />
  </div>
);
