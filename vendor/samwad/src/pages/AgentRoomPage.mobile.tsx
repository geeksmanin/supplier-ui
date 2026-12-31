import React, { useState } from 'react';
import { ArrowLeft, MoreVertical, Users, Settings } from 'lucide-react';
import { AgentAvatar } from '../components/AgentAvatar';
import { VerifiedBlueTick } from '../components/VerifiedBlueTick';
import { SamwadAgent, SamwadAgentContext, resolveAgentBottomNav } from '../agents/types';
import { GroupMemberItem } from '@geeksman/comments';
import { AgentRoomBottomNav } from '../components/AgentRoomBottomNav';
import { AgentRoomModals } from '../components/AgentRoomModals';
import { getAgentDottedWallpaperStyle } from '../utils/agentWallpaper';

const mobileHeaderIconStyle: React.CSSProperties = {
  background: 'none', border: 'none', padding: '6px', cursor: 'pointer', color: '#FFFFFF', display: 'flex', alignItems: 'center',
};
const mobileMenuItemStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '11px 16px',
  background: 'none', border: 'none', textAlign: 'left', fontSize: '0.86rem', fontWeight: 500, color: '#111B21', cursor: 'pointer',
};

interface AgentRoomMobileProps {
  agent: SamwadAgent;
  context: SamwadAgentContext;
  activeTabId: string;
  setActiveTabId: (id: string) => void;
  onBack: () => void;
  onNavigate?: (path: string) => void;
  messages?: any[];
  isLoading?: boolean;
  onPostMessage?: (content: string, metadata?: any) => Promise<void>;
  onRetryMessage?: (msgId: string) => Promise<void> | void;
  // sub-2: messages refresh
  onRefreshMessages?: () => Promise<void>;
  onLoadOlderMessages?: () => Promise<void>;
  hasOlderMessages?: boolean;
  loadingOlderMessages?: boolean;
  // sub-4: participant management
  members?: GroupMemberItem[];
  staffList?: Array<{ id: string; name: string; role?: string; branch?: string; branchCode?: string; avatarText?: string; avatarBg?: string }>;
  isGroupInfoOpen?: boolean;
  setIsGroupInfoOpen?: (open: boolean) => void;
  onAddParticipants?: (staffIds: string[]) => Promise<void>;
  onRemoveParticipant?: (member: GroupMemberItem) => Promise<void>;
  showJoinModal?: boolean;
  onJoinConversation?: () => Promise<void> | void;
  onDismissJoinModal?: () => void;
  mobileDetailHeaderActive?: boolean;
}

export const AgentRoomMobile: React.FC<AgentRoomMobileProps> = ({
  agent,
  context,
  activeTabId,
  setActiveTabId,
  onBack,
  onNavigate,
  messages,
  isLoading = false,
  onPostMessage,
  onRetryMessage,
  onRefreshMessages,
  onLoadOlderMessages,
  hasOlderMessages = false,
  loadingOlderMessages = false,
  members = [],
  staffList = [],
  isGroupInfoOpen: isGroupInfoOpenProp = false,
  setIsGroupInfoOpen: setIsGroupInfoOpenProp,
  onAddParticipants,
  onRemoveParticipant,
  showJoinModal = false,
  onJoinConversation,
  onDismissJoinModal,
  mobileDetailHeaderActive = false,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [localGroupInfoOpen, setLocalGroupInfoOpen] = useState(false);

  const isGroupInfoOpen = setIsGroupInfoOpenProp ? isGroupInfoOpenProp : localGroupInfoOpen;
  const setIsGroupInfoOpen = setIsGroupInfoOpenProp || setLocalGroupInfoOpen;

  const activeTab = agent.tabs?.find((t) => t.id === activeTabId) || agent.tabs?.[0];
  const shouldShowBottomNav = resolveAgentBottomNav(agent, activeTabId);

  return (
    <div className="agent-room-mobile-container" style={{ display: 'flex', flexDirection: 'column', height: '100dvh', width: '100%', ...(agent?.hideHeader ? { backgroundColor: '#FFFFFF' } : getAgentDottedWallpaperStyle(agent?.id)), overflow: 'hidden' }}>
      {/* 1. Executive WhatsApp HIG Top Bar */}
      {!agent?.hideHeader && !mobileDetailHeaderActive && (
      <header
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          backgroundColor: '#008069',
          paddingTop: 'calc(4px + env(safe-area-inset-top, 0px))',
          paddingBottom: '4px',
          paddingLeft: '10px',
          paddingRight: '10px',
          minHeight: 'calc(46px + env(safe-area-inset-top, 0px))',
          boxSizing: 'border-box',
          color: '#FFFFFF',
          zIndex: 50,
          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.12)',
          flexShrink: 0,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, flex: 1 }}>
          <button
            onClick={onBack}
            style={{
              background: 'none',
              border: 'none',
              padding: '6px 8px 6px 2px',
              marginRight: '6px',
              cursor: 'pointer',
              color: '#FFFFFF',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="Back"
          >
            <ArrowLeft size={22} />
          </button>

          <AgentAvatar
            size={32}
            icon={agent.avatarIcon}
            bg={agent.avatarBg}
            isVerified={agent.isVerified}
            style={{ marginRight: '10px' }}
          />

          <div
            style={{ display: 'flex', flexDirection: 'column', minWidth: 0, justifyContent: 'center', cursor: 'pointer' }}
            onClick={() => setIsGroupInfoOpen(true)}
            title="View participants & info"
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontSize: '0.92rem', fontWeight: 700, color: '#FFFFFF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.15 }}>
                {agent.name}
              </span>
              {agent.isVerified && <VerifiedBlueTick size={14} />}
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  fontSize: '0.58rem',
                  fontWeight: 700,
                  color: '#FFFFFF',
                  backgroundColor: 'rgba(255, 255, 255, 0.25)',
                  padding: '1px 5px',
                  borderRadius: '4px',
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                }}
              >
                AI
              </span>
            </div>
            <span style={{ fontSize: '0.72rem', color: 'rgba(255, 255, 255, 0.85)', marginTop: '1px', lineHeight: 1.1 }}>
              {(!agent?.hideParticipants && members.length > 0) ? `${members.length} staff participants` : (agent.subtitle || 'Verified Operations Assistant')}
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          {!agent?.hideParticipants && (
            <button type="button" onClick={() => setIsGroupInfoOpen(true)} style={mobileHeaderIconStyle} aria-label="View Participants" title="View Participants">
              <Users size={20} />
            </button>
          )}

          {(agent.settingsComponent || agent.onOpenSettings) && (
            <button
              type="button"
              onClick={() => (agent.onOpenSettings ? agent.onOpenSettings(context) : setSettingsOpen(true))}
              style={mobileHeaderIconStyle}
              aria-label="Agent Settings"
              title="Agent Settings"
            >
              <Settings size={20} />
            </button>
          )}

          {/* 3-Dot Overflow Menu */}
          <div style={{ position: 'relative' }}>
            <button onClick={() => setMenuOpen(!menuOpen)} style={mobileHeaderIconStyle} aria-label="Agent Actions">
              <MoreVertical size={20} />
            </button>

            {menuOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 9998, backgroundColor: 'transparent' }} onClick={() => setMenuOpen(false)} />
                <div
                  style={{
                    position: 'absolute', top: '100%', right: 0, marginTop: '4px', backgroundColor: '#FFFFFF',
                    borderRadius: '10px', boxShadow: '0 4px 16px rgba(0,0,0,0.18)', minWidth: '220px', zIndex: 9999, overflow: 'hidden', padding: '4px 0',
                  }}
                >
                  <button type="button" onClick={() => { setMenuOpen(false); setIsGroupInfoOpen(true); }} style={mobileMenuItemStyle}>
                    <Users size={16} color="#008069" />
                    <span>Group Info ({members.length} participants)</span>
                  </button>

                  {(agent.settingsComponent || agent.onOpenSettings) && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        if (agent.onOpenSettings) agent.onOpenSettings(context);
                        else setSettingsOpen(true);
                      }}
                      style={mobileMenuItemStyle}
                    >
                      <Settings size={16} color="#008069" />
                      <span>Agent Settings</span>
                    </button>
                  )}

                  {agent.headerActions?.map((action) => (
                    <button
                      key={action.id}
                      onClick={() => { setMenuOpen(false); action.action(context); }}
                      style={{ ...mobileMenuItemStyle, color: action.variant === 'danger' ? '#EF4444' : '#111B21' }}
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
    )}

      {/* 2. Classic WhatsApp Underline Tabs Bar - Only when multiple tabs exist */}
      {agent.tabs && agent.tabs.length > 1 && (
        <nav
          style={{
            display: 'flex',
            backgroundColor: '#008069',
            color: '#FFFFFF',
            zIndex: 40,
            borderTop: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          {agent.tabs.map((tab) => {
            const isActive = tab.id === activeTabId;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTabId(tab.id)}
                style={{
                  flex: 1,
                  padding: '10px 0 9px 0',
                  background: 'none',
                  border: 'none',
                  color: isActive ? '#FFFFFF' : 'rgba(255, 255, 255, 0.72)',
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 700 : 600,
                  letterSpacing: '0.4px',
                  cursor: 'pointer',
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'all 0.15s cubic-bezier(0.25, 0.1, 0.25, 1)',
                }}
              >
                {tab.icon}
                <span>{tab.label}</span>
                {typeof tab.badgeCount === 'number' && tab.badgeCount > 0 && (
                  <span
                    style={{
                      backgroundColor: '#25D366',
                      color: '#FFFFFF',
                      borderRadius: '10px',
                      padding: '1px 6px',
                      fontSize: '0.68rem',
                      fontWeight: 700,
                    }}
                  >
                    {tab.badgeCount}
                  </span>
                )}
                {/* Animated Emerald Active Indicator */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '3.5px',
                      backgroundColor: '#FFFFFF',
                      borderTopLeftRadius: '2px',
                      borderTopRightRadius: '2px',
                    }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* 3. Active Tab Viewport */}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', position: 'relative' }}>
        {activeTab && activeTab.component ? (
          <activeTab.component
            agent={agent}
            context={context}
            messages={messages}
            isLoading={isLoading}
            onNavigateToTab={(tabId) => setActiveTabId(tabId)}
            onPostMessage={onPostMessage}
            onRetryMessage={onRetryMessage}
            onRefreshMessages={onRefreshMessages}
            onLoadOlderMessages={onLoadOlderMessages}
            hasOlderMessages={hasOlderMessages}
            loadingOlderMessages={loadingOlderMessages}
            isMobile={true}
            onBack={onBack}
          />
        ) : (agent as any).component ? (
          React.createElement((agent as any).component, {
            agent,
            context,
            messages,
            isLoading,
            onBack,
            onPostMessage,
            onRetryMessage,
            onRefreshMessages,
            onLoadOlderMessages,
            hasOlderMessages,
            loadingOlderMessages,
            isMobile: true,
          })
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#667781', fontSize: '0.9rem' }}>
            No component registered for tab: {activeTabId}
          </div>
        )}
      </main>

      {/* 4. Configurable Mobile Bottom Navigation Bar */}
      {shouldShowBottomNav && !mobileDetailHeaderActive && (
        <AgentRoomBottomNav onNavigate={onNavigate || context.navigate} />
      )}

      <AgentRoomModals
        variant="mobile"
        agent={agent}
        context={context}
        settingsOpen={settingsOpen}
        onCloseSettings={() => setSettingsOpen(false)}
        isGroupInfoOpen={isGroupInfoOpen}
        onCloseGroupInfo={() => setIsGroupInfoOpen(false)}
        members={members}
        staffList={staffList}
        onAddParticipants={onAddParticipants}
        onRemoveParticipant={onRemoveParticipant}
        showJoinModal={showJoinModal}
        onJoinConversation={onJoinConversation}
        onDismissJoinModal={onDismissJoinModal}
      />
    </div>
  );
};
