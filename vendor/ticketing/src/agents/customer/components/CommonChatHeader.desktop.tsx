import React from 'react';
import {
  ArrowLeft,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  RefreshCw,
  Plus,
  MoreVertical,
} from 'lucide-react';
import { AgentAvatar, VerifiedBlueTick } from '@geeksman/core-ui';
import { ModernTicketIcon } from '../../../components/icons/ModernTicketIcon';

export interface CommonChatHeaderDesktopProps {
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  onRefresh?: () => void;
  onOpenOpCard: () => void;
}

export const CommonChatHeaderDesktop: React.FC<CommonChatHeaderDesktopProps> = ({
  onBack,
  onToggleSidebar,
  isSidebarCollapsed,
  onRefresh,
  onOpenOpCard,
}) => {
  return (
    <div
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
      }}
    >
      {/* Left: Back (optional) + Extended Toggle + Agent Avatar + Title + Badges + Subtitle */}
      <div style={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
        {onBack && (
          <button
            onClick={onBack}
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
            aria-label="Back"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        {onToggleSidebar && (
          <button
            onClick={onToggleSidebar}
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
        )}

        <AgentAvatar
          size={42}
          icon={<ModernTicketIcon size={30} />}
          bg="#FFFFFF"
          isVerified={true}
          style={{ marginRight: '14px', flexShrink: 0 }}
        />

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
      </div>

      {/* Right: Quick Header Actions (Participants, Refresh, Raise Ticket, 3-Dots) */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => onOpenOpCard()}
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
          title="View Support Team Participants"
          aria-label="View Participants"
        >
          <Users size={15} />
          <span>2 Participants</span>
        </button>

        {onRefresh && (
          <button
            type="button"
            onClick={onRefresh}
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
            title="Refresh messages & tickets"
            aria-label="Refresh"
          >
            <RefreshCw size={14} />
            <span>Refresh</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onOpenOpCard()}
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

        <button
          type="button"
          onClick={() => onOpenOpCard()}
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
    </div>
  );
};
