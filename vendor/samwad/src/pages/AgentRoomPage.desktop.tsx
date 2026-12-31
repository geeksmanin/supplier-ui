import React, { useState } from 'react';
import { SamwadAgent, SamwadAgentContext } from '../agents/types';
import { GroupMemberItem } from '@geeksman/comments';
import { AgentRoomDesktopHeader } from '../components/AgentRoomDesktopHeader';
import { AgentRoomModals } from '../components/AgentRoomModals';
import { getAgentDottedWallpaperStyle } from '../utils/agentWallpaper';

interface AgentRoomDesktopProps {
  agent: SamwadAgent;
  context: SamwadAgentContext;
  activeTabId: string;
  setActiveTabId: (id: string) => void;
  onBack?: () => void;
  messages?: any[];
  isLoading?: boolean;
  onPostMessage?: (content: string, metadata?: any) => Promise<void>;
  standalone?: boolean;
  isSidebarCollapsed?: boolean;
  onToggleSidebar?: () => void;
  // sub-2: messages refresh
  onRefreshMessages?: () => Promise<void>;
  onRetryMessage?: (msgId: string) => Promise<void> | void;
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
}

export const AgentRoomDesktop: React.FC<AgentRoomDesktopProps> = ({
  agent,
  context,
  activeTabId,
  setActiveTabId,
  onBack,
  messages,
  isLoading = false,
  onPostMessage,
  standalone = false,
  isSidebarCollapsed = false,
  onToggleSidebar,
  onRefreshMessages,
  onRetryMessage,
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
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [localGroupInfoOpen, setLocalGroupInfoOpen] = useState(false);

  const isGroupInfoOpen = setIsGroupInfoOpenProp ? isGroupInfoOpenProp : localGroupInfoOpen;
  const setIsGroupInfoOpen = setIsGroupInfoOpenProp || setLocalGroupInfoOpen;

  const activeTab = agent.tabs?.find((t) => t.id === activeTabId) || agent.tabs?.[0];

  return (
    <div
      className="agent-room-desktop-container"
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: standalone ? 'calc(100vh - 110px)' : '100%',
        width: standalone ? 'min(1360px, calc(100% - 32px))' : '100%',
        margin: standalone ? '16px auto' : 0,
        borderRadius: standalone ? '12px' : 0,
        boxShadow: standalone ? '0 4px 20px rgba(0, 0, 0, 0.08)' : 'none',
        border: standalone ? '1px solid #D1D7DB' : 'none',
        borderLeft: standalone ? '1px solid #D1D7DB' : '1px solid #D1D7DB',
        ...(agent.hideHeader ? { backgroundColor: '#FFFFFF' } : getAgentDottedWallpaperStyle(agent.id)),
        overflow: 'hidden',
        boxSizing: 'border-box',
      }}
    >
      {/* 1. WhatsApp Web Desktop Header Bar (for Agent Stock, confined to product-list column only) */}
      {!agent.hideHeader && agent.id !== 'agent-stock' && (
        <AgentRoomDesktopHeader
          agent={agent}
          context={context}
          members={members}
          onBack={onBack}
          onToggleSidebar={onToggleSidebar}
          isSidebarCollapsed={isSidebarCollapsed}
          onOpenGroupInfo={() => setIsGroupInfoOpen(true)}
          onRefreshMessages={onRefreshMessages}
          onOpenSettings={() => setSettingsOpen(true)}
          menuOpen={menuOpen}
          setMenuOpen={setMenuOpen}
        />
      )}

      {/* 2. Desktop Underline Tabs Bar - Only when multiple tabs exist */}
      {agent.tabs && agent.tabs.length > 1 && (
        <nav
          style={{
            display: 'flex',
            backgroundColor: '#FFFFFF',
            borderBottom: '1px solid #E9EDEF',
            zIndex: 40,
            flexShrink: 0,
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
                  padding: '11px 0',
                  background: 'none',
                  border: 'none',
                  color: isActive ? '#008069' : '#54656F',
                  fontSize: '0.84rem',
                  fontWeight: isActive ? 700 : 600,
                  letterSpacing: '0.3px',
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
                {/* Emerald Active Indicator Bar */}
                {isActive && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 0,
                      left: '10%',
                      right: '10%',
                      height: '3px',
                      backgroundColor: '#008069',
                      borderRadius: '3px 3px 0 0',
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
            isMobile={false}
            onBack={onBack}
            onToggleSidebar={onToggleSidebar}
            isSidebarCollapsed={isSidebarCollapsed}
            agentHeader={
              !agent.hideHeader && agent.id === 'agent-stock' ? (
                <AgentRoomDesktopHeader
                  agent={agent}
                  context={context}
                  members={members}
                  onBack={onBack}
                  onToggleSidebar={onToggleSidebar}
                  isSidebarCollapsed={isSidebarCollapsed}
                  onOpenGroupInfo={() => setIsGroupInfoOpen(true)}
                  onRefreshMessages={onRefreshMessages}
                  onOpenSettings={() => setSettingsOpen(true)}
                  menuOpen={menuOpen}
                  setMenuOpen={setMenuOpen}
                />
              ) : undefined
            }
          />
        ) : (agent as any).component ? (
          React.createElement((agent as any).component, {
            agent,
            context,
            messages,
            isLoading,
            onBack,
            onToggleSidebar,
            isSidebarCollapsed,
            onPostMessage,
            onRetryMessage,
            onRefreshMessages,
            onLoadOlderMessages,
            hasOlderMessages,
            loadingOlderMessages,
            isMobile: false,
          })
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#667781', fontSize: '0.9rem' }}>
            No component registered for tab: {activeTabId}
          </div>
        )}
      </main>
      <AgentRoomModals
        variant="desktop"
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
