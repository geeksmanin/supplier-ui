import React, { useState } from 'react';
import { CheckCircle2, Clock, Share2, Headset, Info, UserCheck } from 'lucide-react';
import { AgentTabProps, getCurrentUser } from '@geeksman/core-ui';
import { WhatsAppChatRoom, WhatsAppChatMenuAction } from '@geeksman/comments';
import { useStaffTicketing, StaffTicketItem, TransferPayload } from '../hooks/useStaffTicketing';
import { useStaffTicketChat } from '../hooks/useStaffTicketChat';
import { StaffTicketTransferModal } from './StaffTicketTransferModal';
import { TicketDetailDrawer } from './TicketDetailDrawer';

export interface StaffTicketChatTabProps extends AgentTabProps {
  selectedTicket?: StaffTicketItem | null;
  onTicketStatusChange?: (ticketId: string, status: string) => Promise<boolean>;
  onTicketTransfer?: (ticketId: string, payload: TransferPayload) => Promise<boolean>;
  isSplitView?: boolean;
}

export const StaffTicketChatTab: React.FC<StaffTicketChatTabProps> = ({
  agent,
  context,
  onNavigateToTab,
  selectedTicket: propSelectedTicket,
  onTicketStatusChange,
  onTicketTransfer,
  isSplitView = false,
}) => {
  const currentUser = getCurrentUser();
  const currentUserId = context?.currentUserId || currentUser.userId || 'staff_current';
  const currentUserName = context?.userName || currentUser.userName || 'Customer Care';

  const {
    activeTicket: hookActiveTicket,
    transferTicket: hookTransferTicket,
  } = useStaffTicketing(currentUserId, false);

  const activeTicket = propSelectedTicket !== undefined ? propSelectedTicket : hookActiveTicket;
  const transferTicket = async (ticketId: string, payload: TransferPayload): Promise<boolean> => {
    const ok = await hookTransferTicket(ticketId, payload);
    if (onTicketTransfer) {
      try {
        await onTicketTransfer(ticketId, payload);
      } catch (_) {}
    }
    return ok;
  };

  const [showTransferModal, setShowTransferModal] = useState(false);
  const [isDetailDrawerOpen, setIsDetailDrawerOpen] = useState(false);

  const {
    channelId,
    ticketNumber,
    visitRequired,
    callerInfo,
    businessInfo,
    mergedMessages,
    handleSendMessage,
    handleSendMedia,
    handlePostInternalNote,
    updateTicketStatus,
    updateTicket,
  } = useStaffTicketChat({
    activeTicket,
    currentUserId,
    currentUserName,
    onTicketStatusChange,
    showToast: context?.showToast,
  });

  const handleResolveTicket = async () => {
    if (!activeTicket) return;
    try {
      await updateTicketStatus(activeTicket.id, 'resolved');
      if (context?.showToast) {
        context.showToast(`Ticket #${activeTicket.ticket_number} marked as resolved`, 'success');
      }
    } catch (e) {}
  };

  const handleSetInProgress = async () => {
    if (!activeTicket) return;
    try {
      await updateTicketStatus(activeTicket.id, 'in_progress');
      if (context?.showToast) {
        context.showToast(`Ticket #${activeTicket.ticket_number} marked as in progress`, 'info');
      }
    } catch (e) {}
  };

  const menuActions: WhatsAppChatMenuAction[] = [
    {
      id: 'details',
      label: 'Ticket Details & Actions',
      icon: <Info size={16} color="#008069" />,
      onClick: () => setIsDetailDrawerOpen(true),
    },
    {
      id: 'resolve',
      label: 'Mark as Resolved',
      icon: <CheckCircle2 size={16} color="#16A34A" />,
      onClick: handleResolveTicket,
    },
    {
      id: 'in_progress',
      label: 'Mark as In Progress',
      icon: <Clock size={16} color="#2563EB" />,
      onClick: handleSetInProgress,
    },
    {
      id: 'transfer',
      label: 'Transfer Ticket',
      icon: <Share2 size={16} color="#7E22CE" />,
      onClick: () => setShowTransferModal(true),
    },
  ];

  if (!activeTicket) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          backgroundColor: '#F0F2F5',
          padding: '24px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            backgroundColor: '#DCFCE7',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '16px',
            boxShadow: '0 4px 12px rgba(0, 128, 105, 0.12)',
          }}
        >
          <Headset size={40} color="#008069" />
        </div>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, color: '#111B21', margin: '0 0 8px' }}>
          Staff Resolution Room
        </h3>
        <p style={{ fontSize: '0.875rem', color: '#667781', maxWidth: '380px', margin: '0 0 20px', lineHeight: 1.5 }}>
          Select a ticket from the left queue to review customer inquiries, reply in real-time, or transfer issues across departments.
        </p>
        {!isSplitView && onNavigateToTab && (
          <button
            onClick={() => onNavigateToTab('tickets')}
            style={{
              padding: '10px 20px',
              borderRadius: '24px',
              backgroundColor: '#008069',
              color: '#FFFFFF',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.875rem',
              cursor: 'pointer',
              boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
            }}
          >
            Pick Ticket from Inbox →
          </button>
        )}
      </div>
    );
  }

  const getCustomerInitials = (name?: string) => {
    if (!name) return 'TC';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const isTicketResolved =
    activeTicket.status === 'resolved' || activeTicket.status === 'closed';
  const isAssignedToMe =
    Boolean(currentUserId) && activeTicket.assigned_to_id === currentUserId;

  const handleClaimTicket = async () => {
    await transferTicket(activeTicket.id, {
      newStaffId: currentUserId,
      newStaffName: currentUserName,
      reason: 'Claimed by staff from Customer Care queue',
    });
    if (context?.showToast) {
      context.showToast(`Ticket #${activeTicket.ticket_number} assigned to you`, 'success');
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', width: '100%', position: 'relative' }}>
      {/* Slim Quick-Triage Strip (Zero menu hunting for common staff actions) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
          padding: '6px 14px',
          backgroundColor: isTicketResolved ? '#f0fdf4' : '#f8fafc',
          borderBottom: '1px solid #e2e8f0',
          flexWrap: 'wrap',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#475569' }}>
          <span style={{ fontWeight: 700, color: '#0f172a' }}>{ticketNumber ? `#${ticketNumber}` : 'Support Ticket'}</span>
          <span>•</span>
          <span>{activeTicket.assigned_to_name ? `Owner: ${activeTicket.assigned_to_name}` : 'Unassigned'}</span>
          {isTicketResolved && (
            <span
              style={{
                padding: '1px 7px',
                borderRadius: '10px',
                backgroundColor: '#dcfce7',
                color: '#15803d',
                fontSize: '11px',
                fontWeight: 700,
              }}
            >
              Resolved (Read-Only)
            </span>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {!isTicketResolved && !isAssignedToMe && (
            <button
              type="button"
              onClick={handleClaimTicket}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid #bfdbfe',
                backgroundColor: '#eff6ff',
                color: '#1d4ed8',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <UserCheck size={13} />
              <span>Assign to Me</span>
            </button>
          )}
          {!isTicketResolved && activeTicket.status !== 'in_progress' && (
            <button
              type="button"
              onClick={handleSetInProgress}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: '6px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#334155',
                fontSize: '11.5px',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Clock size={13} />
              <span>In Progress</span>
            </button>
          )}
          {!isTicketResolved && (
            <button
              type="button"
              onClick={handleResolveTicket}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '4px',
                padding: '4px 10px',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#16a34a',
                color: '#ffffff',
                fontSize: '11.5px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <CheckCircle2 size={13} />
              <span>Resolve</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setShowTransferModal(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
              color: '#475569',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Share2 size={13} />
            <span>Transfer</span>
          </button>
          <button
            type="button"
            onClick={() => setIsDetailDrawerOpen(true)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              padding: '4px 10px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              fontSize: '11.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <Info size={13} />
            <span>Details</span>
          </button>
        </div>
      </div>

      <WhatsAppChatRoom
        channelId={channelId}
        title={
          callerInfo?.name
            ? ticketNumber
              ? `${callerInfo.name} • #${ticketNumber}`
              : callerInfo.name
            : ticketNumber
              ? `Ticket #${ticketNumber}`
              : activeTicket.title || 'Support Ticket'
        }
        subtitle={`${activeTicket.title || 'Support Discussion'} • ${activeTicket.status.toUpperCase()} • ${activeTicket.priority.toUpperCase()}`}
        avatarText={getCustomerInitials(activeTicket.customer_name)}
        avatarBg={activeTicket.priority === 'urgent' ? '#FEE2E2' : '#DCFCE7'}
        messages={mergedMessages}
        currentUserId={currentUserId}
        ticketId={activeTicket.id}
        ticketTitle={activeTicket.title}
        currentAssigneeName={activeTicket.assigned_to_name}
        menuActions={menuActions}
        onHeaderClick={() => setIsDetailDrawerOpen(true)}
        onBack={() => {
          if (onNavigateToTab) onNavigateToTab('tickets');
        }}
        onSendMessage={handleSendMessage}
        onSendImage={(url, caption) => handleSendMedia(url, caption)}
        onSendDocument={(url, fileName) => handleSendMedia(url, `📎 Document: ${fileName}`)}
        onSendVoiceNote={(_fileOrSec, sec) => {
          handleSendMessage(`🎤 Voice note (${sec || 0}s)`);
        }}
        onTransferTicket={async (newStaffId, reason, _branchCode) => {
          await transferTicket(activeTicket.id, {
            newStaffId,
            reason,
          });
        }}
      />

      {/* Transfer Staff Modal */}
      {showTransferModal && (
        <StaffTicketTransferModal
          ticket={activeTicket}
          isOpen={showTransferModal}
          onClose={() => setShowTransferModal(false)}
          onTransfer={async (ticketId, payload) => {
            await transferTicket(ticketId, payload);
            setShowTransferModal(false);
          }}
        />
      )}

      {/* Slide-over Ticket Details & Lifecycle Drawer */}
      <TicketDetailDrawer
        isOpen={isDetailDrawerOpen}
        onClose={() => setIsDetailDrawerOpen(false)}
        ticket={{ ...activeTicket, visit_required: visitRequired, ticket_number: ticketNumber || 'Support Ticket' }}
        callerInfo={callerInfo}
        businessInfo={businessInfo}
        onStatusChange={async (newStatus) => {
          await updateTicketStatus(activeTicket.id, newStatus);
          if (context?.showToast) {
            context.showToast(`Ticket status updated to ${newStatus}`, 'success');
          }
        }}
        onPriorityChange={async (newPriority) => {
          await updateTicket(activeTicket.id, { priority: newPriority });
          if (activeTicket) activeTicket.priority = newPriority;
          if (context?.showToast) {
            context.showToast(`Priority updated to ${newPriority}`, 'info');
          }
        }}
        onVisitRequiredChange={async (nextVisitRequired) => {
          await updateTicket(activeTicket.id, { visit_required: nextVisitRequired });
          if (activeTicket) activeTicket.visit_required = nextVisitRequired;
          window.dispatchEvent(
            new CustomEvent('ticket_visit_required_updated', {
              detail: { ticketId: activeTicket.id, visit_required: nextVisitRequired },
            })
          );
          if (context?.showToast) {
            context.showToast(`Visit Required set to ${nextVisitRequired ? 'Yes' : 'No'}`, 'info');
          }
        }}
        onLevelChange={async (newLevel) => {
          await updateTicket(activeTicket.id, { level: newLevel });
          if (context?.showToast) {
            context.showToast(`Support level escalated to ${newLevel}`, 'info');
          }
        }}
        onTransferClick={() => {
          setShowTransferModal(true);
        }}
        onPostInternalNote={async (note) => {
          await handlePostInternalNote(note);
        }}
        onNavigateToEntity={(_type, id) => {
          if (onNavigateToTab) {
            onNavigateToTab(`entity-${id}`);
          }
        }}
        onViewBusinessProfile={(ownerId) => {
          window.location.hash = `#/organisations/${ownerId}`;
        }}
      />
    </div>
  );
};
