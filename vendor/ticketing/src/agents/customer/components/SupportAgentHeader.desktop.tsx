import React from 'react';
import {
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  RefreshCw,
  CheckCircle2,
  Plus,
  MoreVertical,
} from 'lucide-react';
import { AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { ModernTicketIcon } from '../../../components/icons/ModernTicketIcon';
import { CustomerTicketSummary } from '../../../types/customerSupport';

export interface SupportAgentHeaderDesktopProps {
  activeView: 'COMMON_CHAT' | 'TICKET_CHAT';
  activeTicket: CustomerTicketSummary | null;
  isResolved: boolean;
  onBack?: () => void;
  selectCommonChat: () => void;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  setIsDetailsOpen: (open: boolean) => void;
  openOpCard: () => void;
  refreshTickets: () => void;
  resolveTicket: (id: string) => void;
}

export const SupportAgentHeaderDesktop: React.FC<SupportAgentHeaderDesktopProps> = ({
  activeView,
  activeTicket,
  isResolved,
  onBack,
  selectCommonChat,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  setIsDetailsOpen,
  openOpCard,
  refreshTickets,
  resolveTicket,
}) => {
  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 16px',
        backgroundColor: '#008069',
        color: '#ffffff',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
        zIndex: 10,
        flexShrink: 0,
        height: '62px',
        boxSizing: 'border-box',
        width: '100%',
      }}
    >
      {/* Left: Back button + Extended toggle + Avatar + Title & Subtitle */}
      <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
        {(activeView === 'TICKET_CHAT' || onBack) && (
          <button
            onClick={() => {
              if (activeView === 'TICKET_CHAT') {
                selectCommonChat();
              } else if (onBack) {
                onBack();
              }
            }}
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 8px 6px 2px',
              marginRight: '8px',
              cursor: 'pointer',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
              borderRadius: '6px',
            }}
            title="Back"
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        <button
          onClick={() => setIsSidebarCollapsed((prev) => !prev)}
          style={{
            background: isSidebarCollapsed ? '#006D59' : 'rgba(255, 255, 255, 0.15)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            borderRadius: '6px',
            padding: '5px 8px',
            marginRight: '12px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            color: '#FFFFFF',
            fontSize: '12px',
            fontWeight: 600,
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            transition: 'all 0.15s ease',
            flexShrink: 0,
          }}
          title={isSidebarCollapsed ? 'Show tickets list' : 'Hide tickets list (Extended Workspace)'}
          type="button"
        >
          {isSidebarCollapsed ? <PanelLeftOpen size={16} color="#FFFFFF" /> : <PanelLeftClose size={16} color="#FFFFFF" />}
          <span style={{ fontSize: '11px', display: 'inline-block' }}>
            {isSidebarCollapsed ? 'Show List' : 'Extended'}
          </span>
        </button>

        <AgentAvatar
          size={42}
          icon={<ModernTicketIcon size={30} />}
          bg="#FFFFFF"
          isVerified={true}
          style={{ marginRight: '14px', flexShrink: 0 }}
        />

        {activeView === 'TICKET_CHAT' && activeTicket ? (
          <div
            onClick={() => setIsDetailsOpen(true)}
            title="Click to view ticket details"
            style={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  maxWidth: '420px',
                }}
              >
                {activeTicket.subject || 'Support Ticket'}
              </span>
              <span
                style={{
                  fontSize: '11px',
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: '10px',
                  backgroundColor: isResolved ? '#dcfce7' : '#fef3c7',
                  color: isResolved ? '#15803d' : '#b45309',
                  flexShrink: 0,
                }}
              >
                {activeTicket.status}
              </span>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  padding: '1px 6px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0,
                }}
              >
                AI AGENT
              </span>
              {activeTicket.priority === 'URGENT' && (
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    padding: '1px 6px',
                    borderRadius: '6px',
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    flexShrink: 0,
                  }}
                >
                  ⚡ Urgent
                </span>
              )}
            </div>
            <span
              style={{
                fontSize: '0.78rem',
                color: 'rgba(255, 255, 255, 0.85)',
                marginTop: '2px',
                fontWeight: 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              #{activeTicket.ticket_number || activeTicket.id.slice(0, 8).toUpperCase()} • {activeTicket.category || 'General Support'}
              {activeTicket.reference_name && ` • Ref: ${activeTicket.reference_name}`} • Click for info ℹ️
            </span>
          </div>
        ) : (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              minWidth: 0,
              justifyContent: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '1.05rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Support Assistant • Live Activity Stream
              </span>
              <VerifiedBlueTick size={16} />
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.62rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  padding: '1px 6px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  flexShrink: 0,
                }}
              >
                AI AGENT
              </span>
            </div>
            <span
              style={{
                fontSize: '0.78rem',
                color: 'rgba(255, 255, 255, 0.85)',
                marginTop: '2px',
                fontWeight: 500,
              }}
            >
              2 staff participants
            </span>
          </div>
        )}
      </div>

      {/* Right: Participants, Refresh, Action button, 3-Dots */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => {
            if (activeView === 'TICKET_CHAT' && activeTicket) {
              setIsDetailsOpen(true);
            } else {
              openOpCard();
            }
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '20px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#FFFFFF',
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            transition: 'all 0.15s ease',
          }}
          title="View participants"
          aria-label="View Participants"
        >
          <Users size={15} />
          <span>{activeView === 'TICKET_CHAT' ? 'Participants' : '2 Participants'}</span>
        </button>

        <button
          type="button"
          onClick={() => refreshTickets()}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            padding: '6px 12px',
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderRadius: '20px',
            fontSize: '0.78rem',
            fontWeight: 600,
            color: '#FFFFFF',
            cursor: 'pointer',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            transition: 'all 0.15s ease',
          }}
          title="Refresh"
          aria-label="Refresh"
        >
          <RefreshCw size={14} />
          <span>Refresh</span>
        </button>

        {activeView === 'TICKET_CHAT' && activeTicket ? (
          !isResolved && (
            <button
              type="button"
              onClick={() => resolveTicket(activeTicket.id)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '6px 14px',
                borderRadius: '20px',
                backgroundColor: '#ffffff',
                color: '#008069',
                border: 'none',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
              }}
            >
              <CheckCircle2 size={15} />
              <span>Mark Resolved</span>
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={() => openOpCard()}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '6px 14px',
              borderRadius: '20px',
              backgroundColor: '#ffffff',
              color: '#008069',
              border: 'none',
              fontSize: '0.78rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            }}
          >
            <Plus size={15} />
            <span>Raise Ticket</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (activeView === 'TICKET_CHAT' && activeTicket) {
              setIsDetailsOpen(true);
            } else {
              openOpCard();
            }
          }}
          style={{
            background: 'none',
            border: 'none',
            padding: '6px',
            color: '#ffffff',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            borderRadius: '6px',
          }}
          title="More options"
          aria-label="More options"
        >
          <MoreVertical size={18} />
        </button>
      </div>
    </header>
  );
};
