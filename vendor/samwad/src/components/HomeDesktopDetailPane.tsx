import React from 'react';
import { PanelLeftOpen } from 'lucide-react';
import { SamwadAppLoader } from '@geeksman/core-ui';
import { WhatsAppDirectoryDesktop, StaffMember } from '@geeksman/comments';
import { AgentsSection } from './AgentsSection';
import { SamwadChatRoomView } from './SamwadChatRoomView';
import { AgentRoomDesktop } from '../pages/AgentRoomPage.desktop';
import { ChatControllerState } from '../hooks/useChatController';
import { ChannelItem } from '../types/chat';
import { styles } from '../pages/Home.desktop.styles';

export interface HomeDesktopDetailPaneProps {
  activeTab: 'chats' | 'agents' | 'orders' | 'directory' | 'settings';
  setActiveTab: (val: 'chats' | 'agents' | 'orders' | 'directory' | 'settings') => void;
  isSidebarCollapsed: boolean;
  onExpandSidebar: () => void;
  onToggleSidebar: () => void;
  selectedChannel: ChannelItem | null;
  onClearChannel: () => void;
  onSelectChannel: (channelId: string) => void;
  staffList: StaffMember[];
  onStartChat?: (staff: StaffMember) => void;
  onCreateGroupClick: () => void;
  onRefreshStaff?: () => void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => void;
  agentRoom: any;
  desktopChat: ChatControllerState;
}

export const HomeDesktopDetailPane: React.FC<HomeDesktopDetailPaneProps> = ({
  activeTab,
  setActiveTab,
  isSidebarCollapsed,
  onExpandSidebar,
  onToggleSidebar,
  selectedChannel,
  onClearChannel,
  onSelectChannel,
  staffList,
  onStartChat,
  onCreateGroupClick,
  onRefreshStaff,
  isRefreshingStaff,
  onSearchStaff,
  agentRoom,
  desktopChat,
}) => {
  const isAgentChannel = Boolean(selectedChannel && (selectedChannel.isAgent || selectedChannel.id.startsWith('agent-')));

  return (
    <div style={styles.detailPane}>
      {isSidebarCollapsed && !isAgentChannel && (
        <button
          onClick={onExpandSidebar}
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            zIndex: 999,
            backgroundColor: '#FFFFFF',
            border: '1px solid #D1D7DB',
            borderRadius: '20px',
            padding: '6px 12px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            fontWeight: 600,
            color: '#008069',
          }}
          title="Show Chats List"
          type="button"
        >
          <PanelLeftOpen size={16} />
          <span>Show List</span>
        </button>
      )}
      {desktopChat.isMessagesLoading && (
        <div className="indeterminate-bar" style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100 }} />
      )}
      {activeTab === 'agents' ? (
        <AgentsSection
          onSelectAgent={(agentId) => {
            setActiveTab('chats');
            onSelectChannel(agentId);
          }}
          isMobile={false}
        />
      ) : activeTab === 'directory' ? (
        <WhatsAppDirectoryDesktop
          staffList={staffList}
          onStartChat={(staff) => {
            setActiveTab('chats');
            if (onStartChat) onStartChat(staff);
            else onSelectChannel(staff.id);
          }}
          onCreateGroupClick={onCreateGroupClick}
          onRefresh={onRefreshStaff}
          isRefreshing={isRefreshingStaff}
          onSearchBackend={onSearchStaff}
        />
      ) : selectedChannel && isAgentChannel ? (
        <AgentRoomDesktop
          agent={agentRoom.agent}
          context={agentRoom.context}
          activeTabId={agentRoom.activeTabId}
          setActiveTabId={agentRoom.setActiveTabId}
          messages={agentRoom.messages}
          isLoading={agentRoom.isLoading}
          onBack={onClearChannel}
          onPostMessage={agentRoom.handlePostMessage}
          onRetryMessage={agentRoom.onRetryMessage}
          isSidebarCollapsed={isSidebarCollapsed}
          onToggleSidebar={onToggleSidebar}
          onRefreshMessages={agentRoom.refetchMessages}
          onLoadOlderMessages={agentRoom.loadOlderMessages}
          hasOlderMessages={agentRoom.hasOlderMessages}
          loadingOlderMessages={agentRoom.loadingOlderMessages}
          members={agentRoom.members}
          staffList={agentRoom.staffList}
          isGroupInfoOpen={agentRoom.isGroupInfoOpen}
          setIsGroupInfoOpen={agentRoom.setIsGroupInfoOpen}
          onAddParticipants={agentRoom.handleAddParticipants}
          onRemoveParticipant={agentRoom.handleRemoveParticipant}
          showJoinModal={agentRoom.showJoinModal}
          onJoinConversation={agentRoom.handleJoinAgentStock}
          onDismissJoinModal={agentRoom.handleDismissJoinModal}
        />
      ) : selectedChannel ? (
        <SamwadChatRoomView
          chat={desktopChat}
          channelMeta={selectedChannel}
          isMobile={false}
          onRefreshStaff={onRefreshStaff}
          isRefreshingStaff={isRefreshingStaff}
          onSearchStaff={onSearchStaff}
        />
      ) : (
        <div style={styles.welcomeSplash}>
          <SamwadAppLoader
            fullscreen={false}
            theme="light"
            backgroundColor="#f0f2f5"
            appName=""
            tagline=""
            statusMessage=""
            statusList={[]}
            style={{ flex: 1, width: '100%' }}
          />
          <div style={styles.splashFooterBar} />
        </div>
      )}
    </div>
  );
};
