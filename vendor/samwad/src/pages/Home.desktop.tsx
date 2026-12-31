import React, { useState } from 'react';
import {
  WhatsAppCreateGroupModalDesktop,
  StaffMember,
} from '@geeksman/comments';
import { SamwadSettingsModal } from '../components/SamwadSettingsModal';
import { HomeDesktopSidebar } from '../components/HomeDesktopSidebar';
import { HomeDesktopDetailPane } from '../components/HomeDesktopDetailPane';
import { DynamicFilterTab, CANONICAL_FILTER_TABS } from '../utils/filterTabs';
import { ChatControllerState } from '../hooks/useChatController';
import { ChannelItem } from '../types/chat';
import { OutboxSummary } from '../store/samwadStore';
import { styles } from './Home.desktop.styles';

export { resolveSenderName, resolveReplyTo } from '../utils/senderUtils';

export interface HomeDesktopProps {
  activeFilter: string;
  setActiveFilter: (val: string) => void;
  activeTab: 'chats' | 'agents' | 'orders' | 'directory' | 'settings';
  setActiveTab: (val: 'chats' | 'agents' | 'orders' | 'directory' | 'settings') => void;
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  menuOpen: boolean;
  setMenuOpen: (val: boolean) => void;
  userEmail: string;
  tenantCode: string;
  currentUserPhoto?: string;
  desktopUserPhoto?: string;
  filteredChannels: ChannelItem[];
  staffList?: StaffMember[];
  filterTabs?: DynamicFilterTab[];
  isLoading?: boolean;
  isLoadingMore?: boolean;
  isDeltaSyncing?: boolean;
  visibleLimit?: number;
  showBackToTop?: boolean;
  onListScroll?: (el: HTMLElement) => void;
  handleLogout: (clearWorkspaceData?: boolean) => void;
  handleChannelClick: (channelId: string) => void;
  handleCreateGroup?: (
    data: { name: string; description: string; memberIds: string[]; icon?: string; color?: string },
    onSuccess?: () => void
  ) => void;
  onStartChat?: (staff: StaffMember) => void;
  onRefreshStaff?: () => void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => void;
  selectedChannelId?: string | null;
  setSelectedChannelId?: (id: string | null) => void;
  selectedDesktopChannel?: ChannelItem | null;
  agentRoom?: any;
  desktopChat?: ChatControllerState;
  updateAvailable?: boolean;
  newVersion?: string;
  applyUpdate?: () => void;
  isCheckingUpdate?: boolean;
  handleCheckForUpdates?: () => void;
  outboxSummary?: OutboxSummary;
  isFlushingOutbox?: boolean;
  onRetryOutbox?: () => void;
}

export const HomeDesktop: React.FC<HomeDesktopProps> = ({
  activeFilter,
  setActiveFilter,
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  menuOpen,
  setMenuOpen,
  userEmail,
  tenantCode,
  currentUserPhoto,
  desktopUserPhoto = '',
  filteredChannels,
  staffList = [],
  filterTabs = CANONICAL_FILTER_TABS,
  isLoading = false,
  isLoadingMore = false,
  isDeltaSyncing = false,
  visibleLimit = 40,
  showBackToTop = false,
  onListScroll,
  handleLogout,
  handleChannelClick,
  handleCreateGroup,
  onStartChat,
  onRefreshStaff,
  isRefreshingStaff,
  onSearchStaff,
  selectedChannelId = null,
  setSelectedChannelId,
  selectedDesktopChannel = null,
  agentRoom,
  desktopChat,
  updateAvailable = false,
  newVersion,
  applyUpdate,
  isCheckingUpdate = false,
  handleCheckForUpdates,
  outboxSummary,
  isFlushingOutbox = false,
  onRetryOutbox,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  return (
    <div style={styles.desktopContainer}>
      <HomeDesktopSidebar
        isSidebarCollapsed={isSidebarCollapsed}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeFilter={activeFilter}
        setActiveFilter={setActiveFilter}
        filterTabs={filterTabs}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
        userEmail={userEmail}
        tenantCode={tenantCode}
        desktopUserPhoto={desktopUserPhoto}
        selectedChannelId={selectedChannelId}
        filteredChannels={filteredChannels}
        visibleLimit={visibleLimit}
        isLoading={isLoading}
        isLoadingMore={isLoadingMore}
        isDeltaSyncing={isDeltaSyncing}
        showBackToTop={showBackToTop}
        updateAvailable={updateAvailable}
        newVersion={newVersion}
        isCheckingUpdate={isCheckingUpdate}
        onApplyUpdate={() => applyUpdate?.()}
        onCheckForUpdates={() => handleCheckForUpdates?.()}
        onOpenCreateGroup={() => setIsCreateGroupOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
        onSelectChannel={handleChannelClick}
        onListScroll={(el) => onListScroll?.(el)}
        outboxSummary={outboxSummary}
        isFlushingOutbox={isFlushingOutbox}
        onRetryOutbox={onRetryOutbox}
      />

      {desktopChat && (
        <HomeDesktopDetailPane
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isSidebarCollapsed={isSidebarCollapsed}
          onExpandSidebar={() => setIsSidebarCollapsed(false)}
          onToggleSidebar={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          selectedChannel={selectedDesktopChannel}
          onClearChannel={() => setSelectedChannelId?.(null)}
          onSelectChannel={handleChannelClick}
          staffList={staffList}
          onStartChat={onStartChat}
          onCreateGroupClick={() => setIsCreateGroupOpen(true)}
          onRefreshStaff={onRefreshStaff}
          isRefreshingStaff={isRefreshingStaff}
          onSearchStaff={onSearchStaff}
          agentRoom={agentRoom}
          desktopChat={desktopChat}
        />
      )}

      <WhatsAppCreateGroupModalDesktop
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        staffList={staffList}
        onCreateGroup={(groupData) => {
          handleCreateGroup?.(groupData, () => setIsCreateGroupOpen(false));
        }}
      />

      <SamwadSettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        userEmail={userEmail}
        tenantCode={tenantCode}
        currentUserPhoto={currentUserPhoto}
        onLogout={handleLogout}
      />
    </div>
  );
};
