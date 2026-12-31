import React, { useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  MoreVertical,
  MessageSquare,
  Users,
  Settings,
  Plus,
  LogOut,
  ChevronUp,
  Download,
  X,
  Bot,
  RefreshCw,
} from 'lucide-react';
import { showAppInstallBanner, DevServerModal } from '@geeksman/core-ui';
import { SamvadLogo } from '../components/SamvadLogo';
import { SettingsMobile } from '../components/SettingsMobile';
import { AgentsSection } from '../components/AgentsSection';
import { NetworkStatusBanner } from '../components/NetworkStatusBanner';
import { OutboxStatusBanner } from '../components/OutboxStatusBanner';
import { OutboxSummary } from '../store/samwadStore';
import { HomeChannelRow } from '../components/HomeChannelRow';
import { MobileAgentChooserSheet } from '../components/MobileAgentChooserSheet';
import { LogoutConfirmModal } from '../components/LogoutConfirmModal';
import { styles } from './Home.mobile.styles';
import {
  WhatsAppDirectoryMobile,
  WhatsAppCreateGroupModalMobile,
  StaffMember,
} from '@geeksman/comments';
import {
  DynamicFilterTab,
  CANONICAL_FILTER_TABS,
  getTab3DIcon,
} from '../utils/filterTabs';
import { ChannelItem } from '../types/chat';

export type { ChannelItem };

export interface HomeMobileProps {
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
  refreshData?: () => void;
  onRefreshStaff?: () => void;
  isRefreshingStaff?: boolean;
  onSearchStaff?: (query: string) => void;
  updateAvailable?: boolean;
  applyUpdate?: () => void;
  isCheckingUpdate?: boolean;
  handleCheckForUpdates?: () => Promise<void>;
  isStandalone?: boolean;
  installPwa?: () => Promise<void>;
  downloadApk?: () => void;
  instructionText?: string | null;
  clearInstructions?: () => void;
  handleBuildTap?: () => void;
  isDevModalOpen?: boolean;
  setIsDevModalOpen?: (val: boolean) => void;
  androidVersion?: string;
  androidVersionCode?: number | string;
  webViewVersion?: string;
  outboxSummary?: OutboxSummary;
  isFlushingOutbox?: boolean;
  onRetryOutbox?: () => void;
}

export const HomeMobile: React.FC<HomeMobileProps> = ({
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
  refreshData,
  onRefreshStaff,
  isRefreshingStaff,
  onSearchStaff,
  updateAvailable = false,
  applyUpdate,
  isCheckingUpdate = false,
  handleCheckForUpdates = () => Promise.resolve(),
  isStandalone = false,
  installPwa = () => Promise.resolve(),
  downloadApk = () => {},
  instructionText = null,
  clearInstructions = () => {},
  handleBuildTap = () => {},
  isDevModalOpen = false,
  setIsDevModalOpen = () => {},
  androidVersion = 'v1.0.17',
  androidVersionCode = 8,
  webViewVersion = 'v1.0.17',
  outboxSummary,
  isFlushingOutbox = false,
  onRetryOutbox,
}) => {
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [isAgentMenuOpen, setIsAgentMenuOpen] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const listRef = useRef<HTMLElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isEmbeddedInErp = location.pathname.startsWith('/samwad');

  const totalUnreadCount = filteredChannels.reduce((sum, ch) => sum + (ch.unreadCount || 0), 0);

  return (
    <div style={styles.container}>
      <header style={styles.headerRow}>
        <div style={styles.headerLeftRow}>
          {isEmbeddedInErp && (
            <button
              type="button"
              data-testid="samwad-erp-back-btn"
              aria-label="Back to Agents"
              onClick={() => navigate('/dashboard')}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(255, 255, 255, 0.14)',
                color: '#FFFFFF',
                cursor: 'pointer',
                flexShrink: 0,
                marginRight: '4px',
              }}
            >
              <ArrowLeft size={20} />
            </button>
          )}
          <SamvadLogo size={28} />
          <div style={styles.headerBrandRow}>
            <h1 style={styles.brandTitle}>संवाद</h1>
            <span style={styles.brandTitle}>Samvad</span>
          </div>
        </div>

        <div style={styles.headerActions}>
          <div style={{ position: 'relative' }}>
            <button style={styles.iconBtn} aria-label="Menu" onClick={() => setMenuOpen(!menuOpen)} type="button">
              <MoreVertical size={22} color="#ffffff" />
            </button>
            {menuOpen && (
              <>
                <div style={styles.menuBackdrop} onClick={() => setMenuOpen(false)} />
                <div style={styles.menuDropdown} onClick={() => setMenuOpen(false)}>
                  <div style={styles.menuUserInfo}>
                    <div style={styles.userEmailText}>{userEmail}</div>
                    <div style={styles.workspaceText}>Workspace: {tenantCode}</div>
                  </div>
                  <button
                    style={styles.menuItem}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setIsCreateGroupOpen(true);
                    }}
                  >
                    <Users size={16} color="#008069" />
                    <span style={styles.menuItemText}>New group</span>
                  </button>
                  <button
                    style={styles.menuItem}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setIsAgentMenuOpen(true);
                    }}
                  >
                    <Bot size={16} color="#008069" />
                    <span style={styles.menuItemText}>AI Assistant</span>
                  </button>
                  <button
                    style={styles.menuItem}
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      showAppInstallBanner();
                    }}
                  >
                    <Download size={16} color="#008069" />
                    <span style={styles.menuItemText}>Install App / APK</span>
                  </button>
                  <button style={styles.menuItem} type="button" onClick={() => setIsLogoutConfirmOpen(true)}>
                    <LogOut size={16} color="#ef4444" />
                    <span style={styles.menuLogoutText}>Log Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      <NetworkStatusBanner />
      <OutboxStatusBanner
        summary={outboxSummary}
        isFlushing={isFlushingOutbox}
        onRetry={onRetryOutbox}
      />

      {(activeTab === 'chats' || activeTab === 'orders') && (
        <div style={styles.searchBarWrapper}>
          <div style={styles.searchBarContainer} className="searchBarContainer bounding-box" data-bounding-box="true">
            <Search size={18} color="#667781" style={{ flexShrink: 0 }} />
            <input
              type="text"
              placeholder="Search chats, contacts, or messages"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={styles.searchInput}
              className="bare-input"
              data-bare-input="true"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                style={styles.clearSearchBtn}
                type="button"
                title="Clear search"
                aria-label="Clear search"
                className="clear-search-btn"
              >
                <X size={16} color="#667781" />
              </button>
            )}
          </div>
        </div>
      )}

      <main
        ref={listRef}
        onScroll={(e) => onListScroll?.(e.currentTarget)}
        style={styles.feedContent}
      >
        {(activeTab === 'chats' || activeTab === 'orders') && (
          <div style={styles.filterPillsRow}>
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.slug;
              return (
                <button
                  key={tab.id || tab.slug}
                  style={isActive ? styles.activePill : styles.inactivePill}
                  onClick={() => setActiveFilter(tab.slug)}
                  type="button"
                >
                  {getTab3DIcon(tab, 14)}
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </div>
        )}

        {isLoading && <div className="indeterminate-bar" />}
        {activeTab === 'agents' ? (
          <AgentsSection onSelectAgent={(agentId) => handleChannelClick(agentId)} isMobile={true} />
        ) : activeTab === 'directory' ? (
          <WhatsAppDirectoryMobile
            staffList={staffList}
            onStartChat={(staff) => {
              if (onStartChat) onStartChat(staff);
              else handleChannelClick(staff.id);
            }}
            onCreateGroupClick={() => setIsCreateGroupOpen(true)}
            onRefresh={onRefreshStaff}
            isRefreshing={isRefreshingStaff}
            onSearchBackend={onSearchStaff}
          />
        ) : activeTab === 'settings' ? (
          <SettingsMobile
            userEmail={userEmail}
            tenantCode={tenantCode}
            currentUserPhoto={currentUserPhoto}
            handleLogout={handleLogout}
            refreshData={refreshData}
            downloadApk={downloadApk}
            installPwa={installPwa}
            isStandalone={isStandalone}
            instructionText={instructionText}
            clearInstructions={clearInstructions}
            handleBuildTap={handleBuildTap}
            isCheckingUpdate={isCheckingUpdate}
            handleCheckForUpdates={handleCheckForUpdates}
            androidVersion={androidVersion}
            androidVersionCode={androidVersionCode}
            webViewVersion={webViewVersion}
          />
        ) : isLoading && filteredChannels.length === 0 ? (
          Array.from({ length: 8 }).map((_, idx) => (
            <div key={idx} style={styles.chatItem}>
              <div className="skeleton-shimmer" style={{ ...styles.avatar, backgroundColor: '#E2E8F0', borderRadius: '50%' }} />
              <div style={styles.chatInfo}>
                <div style={styles.chatHeaderLine}>
                  <div className="skeleton-shimmer" style={{ width: '55%', height: '14px', borderRadius: '4px' }} />
                  <div className="skeleton-shimmer" style={{ width: '40px', height: '10px', borderRadius: '4px' }} />
                </div>
                <div style={{ ...styles.chatSnippetLine, marginTop: '6px' }}>
                  <div className="skeleton-shimmer" style={{ width: '80%', height: '11px', borderRadius: '4px' }} />
                </div>
              </div>
            </div>
          ))
        ) : filteredChannels.length === 0 ? (
          <div style={styles.emptyState}>
            <MessageSquare size={48} color="#94a3b8" />
            <h3 style={styles.emptyTitle}>No conversations</h3>
            <p style={styles.emptySubtitle}>
              {activeFilter !== 'all' ? `No chats found matching filter "${activeFilter}"` : 'All caught up!'}
            </p>
          </div>
        ) : (
          filteredChannels.slice(0, visibleLimit).map((channel) => (
            <HomeChannelRow
              key={channel.id}
              channel={channel}
              rowClassName="chat-item-row"
              onClick={() => handleChannelClick(channel.id)}
              rowStyle={styles.chatItem}
              avatarStyle={styles.avatar}
              detailsStyle={styles.chatInfo}
              topLineStyle={styles.chatHeaderLine}
              titleStyle={styles.chatTitle}
              bottomLineStyle={styles.chatSnippetLine}
              snippetContainerStyle={styles.snippetLeft}
              snippetTextStyle={styles.chatSnippet}
              timeStyle={styles.chatTime}
              unreadBadgeStyle={styles.unreadBadge}
            />
          ))
        )}
        {isLoadingMore && (
          <div style={styles.loadingSpinnerRow}>
            <div style={styles.loadingSpinner} />
          </div>
        )}
      </main>

      {showBackToTop && (
        <button
          style={styles.backToTopBtn}
          aria-label="Back to top"
          onClick={() => listRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
          type="button"
        >
          <ChevronUp size={20} color="#008069" strokeWidth={2.5} />
        </button>
      )}

      {activeTab !== 'settings' && activeTab !== 'agents' && (
        <button
          style={styles.fab}
          aria-label="New Chat"
          type="button"
          onClick={() => {
            if (activeTab === 'chats') setIsCreateGroupOpen(true);
            else setActiveTab('directory');
          }}
        >
          <Plus size={26} color="#ffffff" strokeWidth={2.5} />
        </button>
      )}

      <WhatsAppCreateGroupModalMobile
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        staffList={staffList}
        onCreateGroup={(groupData) => {
          handleCreateGroup?.(groupData, () => setIsCreateGroupOpen(false));
        }}
      />

      <MobileAgentChooserSheet
        isOpen={isAgentMenuOpen}
        onClose={() => setIsAgentMenuOpen(false)}
        onSelectAgent={handleChannelClick}
      />

      <nav style={styles.bottomNav}>
        <button style={styles.navTab} onClick={() => { setActiveTab('chats'); setActiveFilter('all'); }} type="button">
          <div style={{ ...styles.navPill, backgroundColor: activeTab === 'chats' ? '#d9fdd3' : 'transparent' }}>
            <MessageSquare size={22} color={activeTab === 'chats' ? '#008069' : '#54656F'} strokeWidth={activeTab === 'chats' ? 2.5 : 2} />
            {totalUnreadCount > 0 && <span style={styles.tabBadge}>{totalUnreadCount > 99 ? '99+' : totalUnreadCount}</span>}
          </div>
          <span style={{ ...styles.navLabel, color: activeTab === 'chats' ? '#008069' : '#54656F', fontWeight: activeTab === 'chats' ? 700 : 500 }}>
            Chats
          </span>
        </button>

        <button style={styles.navTab} onClick={() => setActiveTab('agents')} type="button" data-tab="agents">
          <div style={{ ...styles.navPill, backgroundColor: activeTab === 'agents' ? '#d9fdd3' : 'transparent' }}>
            <Bot size={22} color={activeTab === 'agents' ? '#008069' : '#54656F'} strokeWidth={activeTab === 'agents' ? 2.5 : 2} />
          </div>
          <span style={{ ...styles.navLabel, color: activeTab === 'agents' ? '#008069' : '#54656F', fontWeight: activeTab === 'agents' ? 700 : 500 }}>
            Agents
          </span>
        </button>

        <button style={styles.navTab} onClick={() => setActiveTab('directory')} type="button">
          <div style={{ ...styles.navPill, backgroundColor: activeTab === 'directory' ? '#d9fdd3' : 'transparent' }}>
            <Users size={22} color={activeTab === 'directory' ? '#008069' : '#54656F'} strokeWidth={activeTab === 'directory' ? 2.5 : 2} />
          </div>
          <span style={{ ...styles.navLabel, color: activeTab === 'directory' ? '#008069' : '#54656F', fontWeight: activeTab === 'directory' ? 700 : 500 }}>
            Directory
          </span>
        </button>

        <button style={styles.navTab} onClick={() => setActiveTab('settings')} type="button">
          <div style={{ ...styles.navPill, backgroundColor: activeTab === 'settings' ? '#d9fdd3' : 'transparent' }}>
            <Settings size={22} color={activeTab === 'settings' ? '#008069' : '#54656F'} strokeWidth={activeTab === 'settings' ? 2.5 : 2} />
          </div>
          <span style={{ ...styles.navLabel, color: activeTab === 'settings' ? '#008069' : '#54656F', fontWeight: activeTab === 'settings' ? 700 : 500 }}>
            Settings
          </span>
        </button>
      </nav>

      <DevServerModal
        isOpen={isDevModalOpen}
        onClose={() => setIsDevModalOpen(false)}
        appName="संवाद (Samvad)"
        defaultProductionUrl="https://business.samwad.geeksman.co.in"
      />
      <LogoutConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={(clearWorkspaceData) => handleLogout(clearWorkspaceData)}
      />
    </div>
  );
};
