import React from 'react';
import { Ticket as TicketIcon } from 'lucide-react';
import { WhatsAppDataList, formatWhatsAppTime } from '@geeksman/core-ui';
import { TicketThreadItem, TicketScopeFilter } from '../hooks/useTicketThreads';
import { StaffTicketInboxTabViewProps } from '../hooks/useStaffTicketInboxTab';
import { StaffTicketTransferModal } from './StaffTicketTransferModal';
import { StaffTicketChatTab } from './StaffTicketChatTab';

const getStatusBadgeConfig = (status: string) => {
  switch (status) {
    case 'open':
      return { label: 'Open', color: '#B45309', bg: '#FEF3C7' };
    case 'in_progress':
      return { label: 'In Progress', color: '#1D4ED8', bg: '#EFF6FF' };
    case 'transferred':
      return { label: 'Transferred', color: '#7E22CE', bg: '#F3E8FF' };
    case 'resolved':
    case 'closed':
      return { label: 'Resolved', color: '#15803D', bg: '#DCFCE7' };
    default:
      return { label: status, color: '#475569', bg: '#F1F5F9' };
  }
};

const getPriorityBadgeConfig = (priority: string) => {
  if (priority === 'urgent') {
    return { label: '🔥 Urgent', color: '#991B1B', bg: '#FEE2E2' };
  }
  if (priority === 'high') {
    return { label: '⚡ High', color: '#C2410C', bg: '#FFEDD5' };
  }
  return undefined;
};

const getAvatarBg = (thread: TicketThreadItem) => {
  if (thread.priority === 'urgent') return '#FEE2E2';
  if (thread.title.toLowerCase().includes('order') || thread.ticket_number.toLowerCase().includes('ord')) {
    return '#E0F2FE';
  }
  return '#DCFCE7';
};

const getAvatarText = (thread: TicketThreadItem) => {
  if (thread.caller_name) {
    const parts = thread.caller_name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return thread.caller_name.slice(0, 2).toUpperCase();
  }
  return (thread.ticket_number || 'TC').slice(0, 2).toUpperCase();
};

const FILTER_PILLS = [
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
    <div
      data-testid="staff-ticket-queue-pane"
      style={{
        width: '420px',
        minWidth: '360px',
        maxWidth: '460px',
        height: '100%',
        flexShrink: 0,
        borderRight: '1px solid #E2E8F0',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: '#FFFFFF',
      }}
    >
      <WhatsAppDataList<TicketThreadItem>
        items={threads}
        selectedId={activeThread?.id}
        isMobile={false}
        isLoading={loading}
        isLoadingMore={loadingMore}
        hasMore={hasMore}
        onLoadMore={loadMore}
        totalCount={totalCount}
        onRefresh={refreshThreads}
        searchPlaceholder="Search tickets by #, customer, issue..."
        searchQuery={search}
        onSearchChange={setSearch}
        filterPills={FILTER_PILLS}
        activeFilter={activeFilter}
        onFilterChange={(k) => setActiveFilter(k as TicketScopeFilter)}
        renderItem={(thread) => ({
          id: thread.id,
          title: thread.title || `Support #${thread.ticket_number}`,
          subtitle: thread.last_message_snippet || thread.description || 'Customer support inquiry in progress...',
          timestamp: formatWhatsAppTime(thread.last_message_at),
          avatarText: getAvatarText(thread),
          avatarBg: getAvatarBg(thread),
          statusBadge: getStatusBadgeConfig(thread.status),
          priorityBadge: getPriorityBadgeConfig(thread.priority),
          metadataLine: (
            <span
              style={{
                display: 'inline-flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '4px',
                whiteSpace: 'normal',
                lineHeight: 1.35,
              }}
            >
              <span>
                <strong style={{ color: '#2563EB' }}>
                  {thread.ticket_number && thread.ticket_number !== 'Support' ? `#${thread.ticket_number}` : 'Ticket'}
                </strong>
                {thread.caller_name ? ` • ${thread.caller_name}` : ''}
                {thread.assigned_staff_name ? ` • 👤 ${thread.assigned_staff_name}` : ' • 👤 Unassigned'}
              </span>
              {thread.visit_required && (
                <span
                  data-testid="staff-inbox-visit-badge"
                  style={{
                    padding: '1px 6px',
                    borderRadius: '8px',
                    fontSize: '10px',
                    fontWeight: 700,
                    backgroundColor: '#e0f2fe',
                    color: '#0369a1',
                    border: '1px solid #7dd3fc',
                    whiteSpace: 'nowrap',
                  }}
                >
                  🏠 Visit Required
                </span>
              )}
            </span>
          ),
          raw: thread,
        })}
        onItemClick={(thread) => setActiveThread(thread)}
        emptyIcon={<TicketIcon size={44} color="#94A3B8" />}
        emptyTitle="No support ticket conversations found"
        emptySubtitle={search ? `No tickets matching "${search}"` : 'All helpdesk queues are clear!'}
      />
    </div>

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
        ticket={transferTargetTicket}
        isOpen={Boolean(transferTargetTicket)}
        onClose={() => setTransferTargetTicket(null)}
        onTransfer={handleModalTransfer}
      />
    )}
  </div>
);
