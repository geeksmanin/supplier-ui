import { useState, useEffect, useCallback, useMemo } from 'react';
import { AgentContext, AgentTabProps } from '@geeksman/core-ui';
import { useTicketThreads, TicketThreadItem, TicketScopeFilter } from './useTicketThreads';
import { StaffTicketItem, TransferPayload, useStaffTicketing } from './useStaffTicketing';

export interface StaffTicketInboxTabViewProps extends AgentTabProps {
  threads: TicketThreadItem[];
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  totalCount: number;
  activeFilter: TicketScopeFilter;
  setActiveFilter: (f: TicketScopeFilter) => void;
  search: string;
  setSearch: (q: string) => void;
  loadMore: () => Promise<void>;
  refreshThreads: () => Promise<void>;
  activeThread: TicketThreadItem | null;
  setActiveThread: (t: TicketThreadItem | null) => void;
  transferTargetTicket: StaffTicketItem | null;
  setTransferTargetTicket: (t: StaffTicketItem | null) => void;
  selectedTicket: StaffTicketItem | null;
  handleOpenChatForThread: (thread: TicketThreadItem) => void;
  handleTicketStatusChange: (ticketId: string, newStatus: string) => Promise<boolean>;
  handleTicketTransfer: (ticketId: string, payload: TransferPayload) => Promise<boolean>;
  handleModalTransfer: (ticketId: string, payload: TransferPayload) => Promise<void>;
}

/**
 * Shared state and orchestration hook for the StaffTicketInboxTab responsive views.
 */
export function useStaffTicketInboxTab(context?: AgentContext) {
  const staffId = context?.currentUserId || 'staff_current';
  const {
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
    patchThreadInPlace,
  } = useTicketThreads(staffId);

  const [transferTargetTicket, setTransferTargetTicket] = useState<StaffTicketItem | null>(null);
  const { transferTicket: persistTransfer } = useStaffTicketing(staffId, false);

  useEffect(() => {
    if (!activeThread && threads.length > 0) {
      setActiveThread(threads[0]);
    }
  }, [threads, activeThread, setActiveThread]);

  const selectedTicket: StaffTicketItem | null = useMemo(
    () =>
      activeThread
        ? {
            id: activeThread.entity_id || activeThread.id,
            ticket_number: activeThread.ticket_number,
            title: activeThread.title,
            description: activeThread.description || '',
            category: activeThread.query || 'Support',
            status: activeThread.status,
            priority: activeThread.priority,
            visit_required: Boolean(activeThread.visit_required),
            assigned_to_id: activeThread.assigned_staff_id || activeThread.assignee_id,
            assigned_to_name: activeThread.assigned_staff_name,
            customer_id: activeThread.caller_id || activeThread.organisation_id,
            customer_name: activeThread.caller_name || activeThread.organisation_name,
            organisation_name: activeThread.organisation_name,
            parent_organisation_id: activeThread.parent_organisation_id,
            parent_organisation_name: activeThread.parent_organisation_name,
            subscription_id: activeThread.subscription_id,
            subscription_name: activeThread.subscription_name,
            reference_type: activeThread.reference_type,
            reference_id: activeThread.reference_id,
            caller_phone: activeThread.caller_phone,
            caller_email: activeThread.caller_email,
            caller_designation: activeThread.caller_designation,
            thread_id: activeThread.id,
            created_at: activeThread.created_at || activeThread.last_message_at || '',
            updated_at: activeThread.updated_at,
          }
        : null,
    [activeThread]
  );

  const handleOpenChatForThread = useCallback(
    (thread: TicketThreadItem) => {
      setActiveThread(thread);
      const targetChannelId = thread.id;
      if (context?.navigate) {
        context.navigate(`/chat/${targetChannelId}`);
      } else {
        window.location.hash = `#/chat/${targetChannelId}`;
      }
    },
    [context, setActiveThread]
  );

  const handleTicketStatusChange = useCallback(
    async (_ticketId: string, newStatus: string) => {
      if (activeThread) {
        patchThreadInPlace(activeThread.id, { status: newStatus });
      }
      return true;
    },
    [activeThread, patchThreadInPlace]
  );

  const handleTicketTransfer = useCallback(
    async (_ticketId: string, payload: TransferPayload) => {
      if (activeThread) {
        patchThreadInPlace(activeThread.id, {
          assigned_staff_id: payload.newStaffId,
          assigned_staff_name: payload.newStaffName,
          assigned_team_id: payload.newTeamId,
        });
      }
      return true;
    },
    [activeThread, patchThreadInPlace]
  );

  const handleModalTransfer = useCallback(
    async (ticketId: string, payload: TransferPayload) => {
      await persistTransfer(ticketId, payload);
      if (activeThread) {
        patchThreadInPlace(activeThread.id, {
          assigned_staff_id: payload.newStaffId,
          assigned_staff_name: payload.newStaffName,
          assigned_team_id: payload.newTeamId,
        });
      }
      setTransferTargetTicket(null);
    },
    [activeThread, patchThreadInPlace, persistTransfer]
  );

  return {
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
    handleOpenChatForThread,
    handleTicketStatusChange,
    handleTicketTransfer,
    handleModalTransfer,
  };
}
