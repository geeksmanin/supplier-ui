import React, { useRef, useState } from 'react';
import {
  Search,
  MoreVertical,
  MessageSquare,
  Users,
  Settings,
  Plus,
  LogOut,
  ChevronUp,
  Download,
  RefreshCw,
  Bot,
  X,
} from 'lucide-react';
import { showAppInstallBanner, CachedImage } from '@geeksman/core-ui';
import { SamvadLogo } from './SamvadLogo';
import { LogoutConfirmModal } from './LogoutConfirmModal';
import { SamvadAssistantAvatar } from './SamvadAssistantAvatar';
import { NetworkStatusBanner } from './NetworkStatusBanner';
import { OutboxStatusBanner } from './OutboxStatusBanner';
import { OutboxSummary } from '../store/samwadStore';
import { HomeChannelRow } from './HomeChannelRow';
import { DynamicFilterTab, getTab3DIcon } from '../utils/filterTabs';
import { ChannelItem } from '../types/chat';
import { styles } from '../pages/Home.desktop.styles';

export interface HomeDesktopSidebarProps {
  isSidebarCollapsed: boolean;
  activeTab: 'chats' | 'agents' | 'orders' | 'directory' | 'settings';
  setActiveTab: (val: 'chats' | 'agents' | 'orders' | 'directory' | 'settings') => void;
  activeFilter: string;
  setActiveFilter: (val: string) => void;
  filterTabs: DynamicFilterTab[];
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  menuOpen: boolean;
  setMenuOpen: (val: boolean) => void;
  userEmail: string;
  tenantCode: string;
  desktopUserPhoto: string;
  selectedChannelId: string | null;
  filteredChannels: ChannelItem[];
  visibleLimit: number;
  isLoading: boolean;
  isLoadingMore: boolean;
  isDeltaSyncing: boolean;
  showBackToTop: boolean;
  updateAvailable: boolean;
  newVersion?: string;
  isCheckingUpdate: boolean;
  onApplyUpdate: () => void;
  onCheckForUpdates: () => void;
  onOpenCreateGroup: () => void;
  onOpenSettings: () => void;
  onLogout: (clearWorkspaceData?: boolean) => void;
  onSelectChannel: (channelId: string) => void;
  onListScroll: (el: HTMLElement) => void;
  outboxSummary?: OutboxSummary;
  isFlushingOutbox?: boolean;
  onRetryOutbox?: () => void;
}

export const HomeDesktopSidebar: React.FC<HomeDesktopSidebarProps> = ({
  isSidebarCollapsed,
  activeTab,
  setActiveTab,
  activeFilter,
  setActiveFilter,
  filterTabs,
  searchQuery,
  setSearchQuery,
  menuOpen,
  setMenuOpen,
  userEmail,
  tenantCode,
  desktopUserPhoto,
  selectedChannelId,
  filteredChannels,
  visibleLimit,
  isLoading,
  isLoadingMore,
  isDeltaSyncing,
  showBackToTop,
  updateAvailable,
  newVersion,
  isCheckingUpdate,
  onApplyUpdate,
  onCheckForUpdates,
  onOpenCreateGroup,
  onOpenSettings,
  onLogout,
  onSelectChannel,
  onListScroll,
  outboxSummary,
  isFlushingOutbox = false,
  onRetryOutbox,
}) => {
  const channelListRef = useRef<HTMLDivElement>(null);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);

  return (
    <div
      style={{
        ...styles.sidebar,
        width: isSidebarCollapsed ? '0px' : '380px',
        minWidth: isSidebarCollapsed ? '0px' : '320px',
        maxWidth: isSidebarCollapsed ? '0px' : '420px',
        borderRight: isSidebarCollapsed ? 'none' : '1px solid #E9EDEF',
        opacity: isSidebarCollapsed ? 0 : 1,
        pointerEvents: isSidebarCollapsed ? 'none' : 'auto',
        transition: 'width 0.22s cubic-bezier(0.25, 0.1, 0.25, 1), opacity 0.18s ease',
      }}
    >
      <div style={styles.sidebarHeader}>
        <div style={styles.sidebarUser}>
          <div
            style={{ ...styles.userAvatar, ...styles.userAvatarWrapper, overflow: 'hidden' }}
            title={`Logged in as ${userEmail} (${(tenantCode || 'WORKSPACE').toUpperCase()}) - Click for options & Logout`}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {desktopUserPhoto ? (
              <CachedImage
                src={desktopUserPhoto}
                alt={userEmail}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                fallback={<span style={styles.userAvatarText}>{userEmail.substring(0, 2).toUpperCase()}</span>}
              />
            ) : (
              <span style={styles.userAvatarText}>{userEmail.substring(0, 2).toUpperCase()}</span>
            )}
            <span style={styles.statusDot} />
          </div>
          <div style={styles.userInfoCol}>
            <div style={styles.titleRow}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <SamvadLogo size={20} />
                <span style={styles.brandTitle}>संवाद Web</span>
                <span
                  style={{
                    ...styles.tenantCodeText,
                    marginTop: 0,
                    padding: '1px 6px',
                    borderRadius: 6,
                    backgroundColor: '#E8FAF4',
                    color: '#008069',
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    lineHeight: 1.4,
                  }}
                >
                  {(tenantCode || 'WORKSPACE').toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div style={styles.sidebarIcons}>
          <button
            style={{ ...styles.iconBtn, background: activeTab === 'directory' ? '#E9EDEF' : 'transparent', borderRadius: '50%' }}
            title={activeTab === 'directory' ? 'Back to Chats' : 'Staff Directory'}
            onClick={() => setActiveTab(activeTab === 'directory' ? 'chats' : 'directory')}
            type="button"
          >
            {activeTab === 'directory' ? (
              <MessageSquare size={18} color="#008069" />
            ) : (
              <Users size={18} color="#54656F" />
            )}
          </button>
          <button style={styles.iconBtn} title="Create Operational Group" onClick={onOpenCreateGroup} type="button">
            <Plus size={19} color="#54656F" />
          </button>
          <div style={styles.menuAnchor}>
            <button
              style={{ ...styles.iconBtn, background: menuOpen ? '#E9EDEF' : 'transparent' }}
              title="Account Menu & Logout"
              onClick={() => setMenuOpen(!menuOpen)}
              type="button"
            >
              <MoreVertical size={19} color={menuOpen ? '#008069' : '#54656F'} />
            </button>

            {menuOpen && (
              <>
                <div
                  style={{ position: 'fixed', inset: 0, zIndex: 9998, backgroundColor: 'transparent' }}
                  onClick={() => setMenuOpen(false)}
                />
                <div style={styles.dropdownMenu} onClick={() => setMenuOpen(false)}>
                  <div style={styles.menuHeader}>
                    <div style={styles.menuSubText}>Signed in as</div>
                    <div style={styles.menuEmailText}>{userEmail}</div>
                  </div>
                  <div style={styles.menuTenantBanner}>
                    SW: {typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'samvad-v1.0.10'}
                  </div>
                  <button
                    style={styles.dropdownItem}
                    onClick={(e) => {
                      e.stopPropagation();
                      setMenuOpen(false);
                      onCheckForUpdates();
                    }}
                    disabled={isCheckingUpdate}
                    type="button"
                  >
                    <RefreshCw size={16} color="#008069" className={isCheckingUpdate ? 'animate-spin' : ''} />
                    <span style={styles.menuItemText}>
                      {isCheckingUpdate ? 'Checking for updates...' : 'Check for Updates'}
                    </span>
                  </button>
                  <button
                    style={styles.dropdownItem}
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectChannel('agent-system');
                    }}
                    type="button"
                  >
                    <SamvadAssistantAvatar size={16} />
                    <span style={styles.menuItemText}>Samvad Assistant</span>
                  </button>
                  <button
                    style={styles.dropdownItem}
                    onClick={() => {
                      setMenuOpen(false);
                      showAppInstallBanner();
                    }}
                    type="button"
                  >
                    <Download size={16} color="#008069" />
                    <span style={styles.menuItemText}>Install App / APK</span>
                  </button>
                  <button
                    type="button"
                    style={styles.dropdownItem}
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenSettings();
                    }}
                  >
                    <Settings size={16} color="#008069" />
                    <span style={styles.menuItemText}>Display &amp; Branch Settings</span>
                  </button>
                  <div style={styles.menuDivider} />
                  <button
                    style={{ ...styles.dropdownItem, backgroundColor: '#FFF5F5', color: '#EA4335', fontWeight: 700 }}
                    onClick={() => {
                      setMenuOpen(false);
                      setIsLogoutConfirmOpen(true);
                    }}
                    type="button"
                  >
                    <LogOut size={16} color="#EA4335" />
                    <span style={styles.menuLogoutText}>Log Out</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <NetworkStatusBanner />
      <OutboxStatusBanner
        summary={outboxSummary}
        isFlushing={isFlushingOutbox}
        onRetry={onRetryOutbox}
        compact={true}
      />

      <div style={styles.searchRow}>
        <div style={styles.searchPill} className="searchPill bounding-box" data-bounding-box="true">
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

      <div style={styles.pillsRow}>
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

      {isLoading && filteredChannels.length === 0 && <div className="indeterminate-bar" />}

      <div style={styles.chatListContainer}>
        <div
          ref={channelListRef}
          onScroll={(e) => onListScroll(e.currentTarget)}
          style={styles.channelList}
        >
          {isLoading && filteredChannels.length === 0 ? (
            Array.from({ length: 8 }).map((_, idx) => (
              <div key={idx} style={styles.channelRow}>
                <div className="skeleton-shimmer" style={{ ...styles.channelAvatar, backgroundColor: '#E2E8F0', borderRadius: '50%' }} />
                <div style={styles.channelDetails}>
                  <div style={styles.channelTopLine}>
                    <div className="skeleton-shimmer" style={{ width: '55%', height: '14px', borderRadius: '4px' }} />
                    <div className="skeleton-shimmer" style={{ width: '40px', height: '10px', borderRadius: '4px' }} />
                  </div>
                  <div style={{ ...styles.channelBottomLine, marginTop: '6px' }}>
                    <div className="skeleton-shimmer" style={{ width: '80%', height: '11px', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>
            ))
          ) : filteredChannels.length === 0 ? (
            <div style={styles.emptyState}>
              <MessageSquare size={44} color="#94A3B8" strokeWidth={1.5} style={styles.emptyListIcon} />
              <div style={styles.emptyListTitle}>No chats found</div>
              <div style={styles.emptyListDesc}>
                {activeFilter !== 'all' ? `No chats matching "${activeFilter}"` : 'All caught up!'}
              </div>
            </div>
          ) : (
            filteredChannels.slice(0, visibleLimit).map((ch) => (
              <HomeChannelRow
                key={ch.id}
                channel={ch}
                isSelected={selectedChannelId === ch.id}
                rowClassName="channel-row-item"
                onClick={() => onSelectChannel(ch.id)}
                rowStyle={styles.channelRow}
                avatarStyle={styles.channelAvatar}
                detailsStyle={styles.channelDetails}
                topLineStyle={styles.channelTopLine}
                titleStyle={styles.channelTitle}
                bottomLineStyle={styles.channelBottomLine}
                snippetContainerStyle={styles.snippetContainer}
                snippetTextStyle={styles.snippetText}
                timeStyle={styles.channelTime}
                unreadBadgeStyle={styles.unreadBadge}
              />
            ))
          )}
          {isLoadingMore && (
            <div style={styles.loadingRow}>
              <div style={styles.loadingSpinner} />
            </div>
          )}
        </div>

        {showBackToTop && (
          <button
            style={styles.backToTopBtn}
            aria-label="Back to top"
            onClick={() => channelListRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
            type="button"
          >
            <ChevronUp size={18} color="#008069" strokeWidth={2.5} />
          </button>
        )}
      </div>

      <LogoutConfirmModal
        isOpen={isLogoutConfirmOpen}
        onClose={() => setIsLogoutConfirmOpen(false)}
        onConfirm={(clearWorkspaceData) => onLogout(clearWorkspaceData)}
      />
    </div>
  );
};
