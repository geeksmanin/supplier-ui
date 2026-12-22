import React from 'react';
import { TicketScopeFilter } from '../hooks/useTicketThreads';
import { StaffTicketInboxTabViewProps } from '../hooks/useStaffTicketInboxTab';
import { StaffTicketTransferModal } from './StaffTicketTransferModal';
import { StaffTicketChatTab } from './StaffTicketChatTab';
import { StaffTicketListPane } from './StaffTicketListPane';

const FILTER_PILLS: { key: TicketScopeFilter; label: string }[] = [
  { key: 'open', label: 'Open' },
  { key: 'unassigned', label: 'Unassigned' },
  { key: 'assigned_to_me', label: 'Assigned to Me' },
  { key: 'urgent', label: 'Urgent' },
  { key: 'visit_required', label: 'Visit Required' },
  { key: 'resolved', label: 'Resolved' },
  { key: 'all', label: 'All' },
];

export const StaffTicketInboxTabDesktop: React.FC<StaffTicketInboxTabViewProps> = ({
  agent,
  context,
  onNavigateToTab,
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
  activeThread,
  setActiveThread,
  transferTargetTicket,
  setTransferTargetTicket,
  selectedTicket,
  handleTicketStatusChange,
  handleTicketTransfer,
  handleModalTransfer,
}) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'row',
      height: '100%',
      width: '100%',
      backgroundColor: '#FFFFFF',
      overflow: 'hidden',
    }}
  >
    <StaffTicketListPane
      threads={threads}
      selectedId={activeThread?.id}
      searchPlaceholder="Search tickets by #, customer, org, issue..."
      emptyTitle="No support ticket conversations found"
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
      onSelectThread={(thread) => setActiveThread(thread)}
    />

    <div
      style={{
        flex: 1,
        minWidth: 0,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#EFEAE2',
      }}
    >
      <StaffTicketChatTab
        agent={agent}
        context={context}
        onNavigateToTab={onNavigateToTab}
        selectedTicket={selectedTicket}
        onTicketStatusChange={handleTicketStatusChange}
        onTicketTransfer={handleTicketTransfer}
        isSplitView={true}
      />
    </div>

    {transferTargetTicket && (
      <StaffTicketTransferModal
        key={transferTargetTicket.id}
        ticket={transferTargetTicket}
        isOpen={Boolean(transferTargetTicket)}
        onClose={() => setTransferTargetTicket(null)}
        onTransfer={handleModalTransfer}
      />
    )}
  </div>
);
