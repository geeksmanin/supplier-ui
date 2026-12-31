import React from 'react';
import { ActiveCardType } from '../types';
import { BranchSelectorCard } from './BranchSelectorCard';
import { AppearanceTypographyCard } from './AppearanceTypographyCard';
import { UserProfileBioCard } from './UserProfileBioCard';
import { VersionUpdatesCard } from './VersionUpdatesCard';
import { DatabaseExplorerCard } from './DatabaseExplorerCard';
import { MediaCacheExplorerCard } from './MediaCacheExplorerCard';
import { OperationalAgentsCard } from './OperationalAgentsCard';
import { LogoutConfirmCard } from './LogoutConfirmCard';
import type {
  CachedMediaFolder,
  MediaCacheSortDir,
  MediaCacheSortField,
} from '@geeksman/core-ui';
import type { MediaCacheItemWithPreview } from '../hooks/useMediaCacheExplorer';

interface SystemAgentCardSwitchProps {
  cardType: Exclude<ActiveCardType, null>;
  isMultiBranch: boolean;
  availableBranches: any[];
  activeBranch: string;
  tenantCode: string;
  onSelectBranch: (code: string) => void;
  settings: any;
  updateSettings: (next: any) => void;
  resetDefaults: () => void;
  currentUser: any;
  userBio: string;
  setUserBio: (bio: string) => void;
  onSaveBio: () => void;
  isBioSaving: boolean;
  isCheckingUpdate: boolean;
  onCheckUpdates: () => void;
  dbEntries: any[];
  isDbLoading: boolean;
  refreshDbExplorer: () => void;
  queryResult: any;
  isQuerying: boolean;
  inspectTable: (db: any, table: string) => void;
  runSql: (db: any, sql: string) => void;
  mediaCurrentFolder: string;
  onNavigateMediaFolder: (folderPath: string) => void;
  mediaShowRecents: boolean;
  onOpenMediaRecents: () => void;
  mediaFolders: CachedMediaFolder[];
  mediaItems: MediaCacheItemWithPreview[];
  mediaStats: { count: number; totalBytes: number; driver: string };
  mediaSearch: string;
  setMediaSearch: (q: string) => void;
  mediaSortBy: MediaCacheSortField;
  mediaSortDir: MediaCacheSortDir;
  onChangeMediaSort: (field: MediaCacheSortField, dir: MediaCacheSortDir) => void;
  isMediaLoading: boolean;
  isMediaLoadingMore: boolean;
  mediaHasMore: boolean;
  refreshMediaExplorer: () => void;
  loadMoreMedia: () => void;
  removeMediaItem: (cacheKey: string) => void;
  clearAllMedia: () => void;
  agentsList: any[];
  toggleAgent: (id: string) => void;
  handleLogout: (clearWorkspaceData?: boolean) => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

export const SystemAgentCardSwitch: React.FC<SystemAgentCardSwitchProps> = (props) => {
  switch (props.cardType) {
    case 'branch':
      return (
        <BranchSelectorCard
          isMultiBranch={props.isMultiBranch}
          availableBranches={props.availableBranches}
          activeBranch={props.activeBranch}
          tenantCode={props.tenantCode}
          onBranchSwitch={props.onSelectBranch}
        />
      );
    case 'appearance':
      return (
        <AppearanceTypographyCard
          settings={props.settings}
          onUpdateSettings={props.updateSettings}
          onResetDefaults={props.resetDefaults}
        />
      );
    case 'profile':
      return (
        <UserProfileBioCard
          userName={props.currentUser?.userName}
          userEmail={props.currentUser?.userEmail}
          tenantCode={props.tenantCode}
          activeBranch={props.activeBranch}
          userBio={props.userBio}
          onChangeBio={props.setUserBio}
          onSaveBio={props.onSaveBio}
          isBioSaving={props.isBioSaving}
        />
      );
    case 'version':
      return (
        <VersionUpdatesCard
          isCheckingUpdate={props.isCheckingUpdate}
          onCheckUpdates={props.onCheckUpdates}
        />
      );
    case 'database':
      return (
        <DatabaseExplorerCard
          entries={props.dbEntries}
          isLoading={props.isDbLoading}
          onRefresh={props.refreshDbExplorer}
          queryResult={props.queryResult}
          isQuerying={props.isQuerying}
          onInspectTable={props.inspectTable}
          onRunSql={props.runSql}
          isFullScreen={props.isFullScreen}
          onToggleFullScreen={props.onToggleFullScreen}
        />
      );
    case 'media':
      return (
        <MediaCacheExplorerCard
          currentFolder={props.mediaCurrentFolder}
          onNavigateFolder={props.onNavigateMediaFolder}
          showRecents={props.mediaShowRecents}
          onOpenRecents={props.onOpenMediaRecents}
          folders={props.mediaFolders}
          items={props.mediaItems}
          stats={props.mediaStats}
          search={props.mediaSearch}
          onChangeSearch={props.setMediaSearch}
          sortBy={props.mediaSortBy}
          sortDir={props.mediaSortDir}
          onChangeSort={props.onChangeMediaSort}
          isLoading={props.isMediaLoading}
          isLoadingMore={props.isMediaLoadingMore}
          hasMore={props.mediaHasMore}
          onRefresh={props.refreshMediaExplorer}
          onLoadMore={props.loadMoreMedia}
          onRemoveItem={props.removeMediaItem}
          onClearAll={props.clearAllMedia}
          isFullScreen={props.isFullScreen}
          onToggleFullScreen={props.onToggleFullScreen}
        />
      );
    case 'agents':
      return (
        <OperationalAgentsCard
          agentsList={props.agentsList}
          onToggleAgent={props.toggleAgent}
        />
      );
    case 'logout':
      return <LogoutConfirmCard onConfirmLogout={props.handleLogout} />;
    default:
      return null;
  }
};

export const SystemAgentFullscreenPane: React.FC<SystemAgentCardSwitchProps> = (props) => (
  <div
    style={{
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      backgroundColor: '#FFFFFF',
      padding: '10px 12px',
      boxSizing: 'border-box',
    }}
  >
    <SystemAgentCardSwitch {...props} isFullScreen />
  </div>
);
