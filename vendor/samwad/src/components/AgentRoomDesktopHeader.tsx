import React from 'react';
import {
  ArrowLeft,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Users,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { GroupMemberItem } from '@geeksman/comments';
import { AgentAvatar } from './AgentAvatar';
import { VerifiedBlueTick } from './VerifiedBlueTick';
import { SamwadAgent, SamwadAgentContext } from '../agents/types';

interface AgentRoomDesktopHeaderProps {
  agent: SamwadAgent;
  context: SamwadAgentContext;
  members: GroupMemberItem[];
  onBack?: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed: boolean;
  onOpenGroupInfo: () => void;
  onRefreshMessages?: () => Promise<void>;
  onOpenSettings: () => void;
  menuOpen: boolean;
  setMenuOpen: (open: boolean) => void;
}

const pillButtonStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  padding: '4px 10px',
  backgroundColor: 'rgba(255, 255, 255, 0.18)',
  border: '1px solid rgba(255, 255, 255, 0.3)',
  borderRadius: '16px',
  fontSize: '0.73rem',
  fontWeight: 600,
  color: '#FFFFFF',
  cursor: 'pointer',
  boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
  transition: 'all 0.15s ease',
};

const menuItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  width: '100%',
  padding: '10px 16px',
  background: 'none',
  border: 'none',
  textAlign: 'left',
  fontSize: '0.84rem',
  fontWeight: 500,
  color: '#111B21',
  cursor: 'pointer',
};

export const AgentRoomDesktopHeader: React.FC<AgentRoomDesktopHeaderProps> = ({
  agent,
  context,
  members,
  onBack,
  onToggleSidebar,
  isSidebarCollapsed,
  onOpenGroupInfo,
  onRefreshMessages,
  onOpenSettings,
  menuOpen,
  setMenuOpen,
}) => (
  <header
    style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: '#008069',
      padding: '4px 12px',
      borderBottom: '1px solid #006D59',
      color: '#FFFFFF',
      zIndex: 50,
      flexShrink: 0,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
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
            padding: '5px',
            marginRight: '8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#FFFFFF',
            boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
            transition: 'all 0.15s ease',
            flexShrink: 0,
          }}
          title={
            isSidebarCollapsed ? 'Show main chats list' : 'Hide main chats list (Extended Workspace)'
          }
          aria-label={isSidebarCollapsed ? 'Show main chats list' : 'Extended Workspace'}
          type="button"
        >
          {isSidebarCollapsed ? (
            <PanelLeftOpen size={16} color="#FFFFFF" />
          ) : (
            <PanelLeftClose size={16} color="#FFFFFF" />
          )}
        </button>
      )}

      <AgentAvatar
        size={28}
        icon={agent.avatarIcon}
        bg={agent.avatarBg}
        isVerified={agent.isVerified}
        style={{ marginRight: '8px' }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          minWidth: 0,
          cursor: 'pointer',
        }}
        onClick={onOpenGroupInfo}
        title="View participants & info"
      >
        <span
          style={{
            fontSize: '0.88rem',
            fontWeight: 700,
            color: '#FFFFFF',
            letterSpacing: '-0.01em',
            lineHeight: 1.15,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {agent.name}
        </span>
        {agent.isVerified && <VerifiedBlueTick size={14} />}
      </div>
    </div>

    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
      {agent.headerActions
        ?.filter((action) => !action.menuOnly)
        .slice(0, 2)
        .map((action) => (
          <button
            key={action.id}
            onClick={() => action.action(context)}
            style={{
              ...pillButtonStyle,
              backgroundColor: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              borderRadius: '8px',
            }}
          >
            {typeof action.icon === 'function' ? action.icon() : action.icon}
            <span>{typeof action.label === 'function' ? action.label() : action.label}</span>
          </button>
        ))}

      <div style={{ position: 'relative' }}>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            background: 'none',
            border: 'none',
            padding: '6px',
            cursor: 'pointer',
            color: '#FFFFFF',
            display: 'flex',
          }}
          aria-label="More Options"
        >
          <MoreVertical size={20} />
        </button>

        {menuOpen && (
          <>
            <div
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 9998,
                backgroundColor: 'transparent',
              }}
              onClick={() => setMenuOpen(false)}
            />
            <div
              style={{
                position: 'absolute',
                top: '100%',
                right: 0,
                marginTop: '4px',
                backgroundColor: '#FFFFFF',
                borderRadius: '8px',
                boxShadow: '0 4px 16px rgba(0,0,0,0.15)',
                minWidth: '220px',
                zIndex: 9999,
                overflow: 'hidden',
                padding: '4px 0',
              }}
            >
              {!agent.hideParticipants && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenGroupInfo();
                  }}
                  style={menuItemStyle}
                >
                  <Users size={16} color="#008069" />
                  <span>Group Info ({members.length} participants)</span>
                </button>
              )}

              {onRefreshMessages && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    void onRefreshMessages();
                  }}
                  style={menuItemStyle}
                >
                  <RefreshCw size={16} color="#008069" />
                  <span>Refresh Messages</span>
                </button>
              )}

              {(agent.settingsComponent || agent.onOpenSettings) && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    if (agent.onOpenSettings) agent.onOpenSettings(context);
                    else onOpenSettings();
                  }}
                  style={menuItemStyle}
                >
                  <Settings size={16} color="#008069" />
                  <span>Agent Settings</span>
                </button>
              )}

              {agent.headerActions?.map((action) => (
                <button
                  key={action.id}
                  onClick={() => {
                    setMenuOpen(false);
                    action.action(context);
                  }}
                  style={{
                    ...menuItemStyle,
                    color: action.variant === 'danger' ? '#EF4444' : '#111B21',
                  }}
                >
                  {typeof action.icon === 'function' ? action.icon() : action.icon}
                  <span>{typeof action.label === 'function' ? action.label() : action.label}</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  </header>
);
