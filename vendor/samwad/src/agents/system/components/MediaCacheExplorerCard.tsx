import React, { useState } from 'react';
import {
  ArrowDownUp,
  ChevronRight,
  Clock,
  FileImage,
  Home,
  LayoutGrid,
  List,
  Maximize2,
  Minimize2,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  CachedMediaFolder,
  MediaCacheSortDir,
  MediaCacheSortField,
} from '@geeksman/core-ui';
import type { MediaCacheItemWithPreview } from '../hooks/useMediaCacheExplorer';
import { mcStyles } from './MediaCacheExplorerCard.styles';
import { formatCacheBytes, MediaCacheFileList, MediaCacheFolderList } from './MediaCacheItemViews';

interface MediaCacheExplorerCardProps {
  currentFolder: string;
  onNavigateFolder: (folderPath: string) => void;
  showRecents: boolean;
  onOpenRecents: () => void;
  folders: CachedMediaFolder[];
  items: MediaCacheItemWithPreview[];
  stats: { count: number; totalBytes: number; driver: string };
  search: string;
  onChangeSearch: (q: string) => void;
  sortBy: MediaCacheSortField;
  sortDir: MediaCacheSortDir;
  onChangeSort: (field: MediaCacheSortField, dir: MediaCacheSortDir) => void;
  isLoading: boolean;
  isLoadingMore?: boolean;
  hasMore?: boolean;
  onRefresh: () => void;
  onLoadMore?: () => void;
  onRemoveItem: (cacheKey: string) => void;
  onClearAll: () => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

const SORT_OPTIONS: Array<{ field: MediaCacheSortField; dir: MediaCacheSortDir; label: string }> = [
  { field: 'last_accessed_at', dir: 'desc', label: 'Recent' },
  { field: 'created_at', dir: 'desc', label: 'Newest' },
  { field: 'size_bytes', dir: 'desc', label: 'Largest' },
  { field: 'file_name', dir: 'asc', label: 'Name' },
];

export const MediaCacheExplorerCard: React.FC<MediaCacheExplorerCardProps> = ({
  currentFolder,
  onNavigateFolder,
  showRecents,
  onOpenRecents,
  folders,
  items,
  stats,
  search,
  onChangeSearch,
  sortBy,
  sortDir,
  onChangeSort,
  isLoading,
  isLoadingMore = false,
  hasMore = false,
  onRefresh,
  onLoadMore,
  onRemoveItem,
  onClearAll,
  isFullScreen = false,
  onToggleFullScreen,
}) => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const breadcrumbs = currentFolder ? currentFolder.split('/').filter(Boolean) : [];

  const handleCopy = (value: string) => {
    try {
      void navigator.clipboard.writeText(value);
      setCopiedKey(value);
      setTimeout(() => setCopiedKey(null), 1500);
    } catch {}
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, height: isFullScreen ? '100%' : undefined, minHeight: 0 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
          <FileImage size={15} color="#008069" style={{ flexShrink: 0 }} />
          <span style={{ fontWeight: 700, fontSize: 13, color: '#0F172A', whiteSpace: 'nowrap' }}>Cached Media</span>
          <span style={mcStyles.driverBadge}>{stats.driver}</span>
          <span style={{ fontSize: 11, color: '#475569', fontWeight: 600, whiteSpace: 'nowrap' }}>
            {stats.count} · {formatCacheBytes(stats.totalBytes)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <button type="button" onClick={onRefresh} disabled={isLoading} style={mcStyles.headerBtn}>
            <RefreshCw size={12} />
            Refresh
          </button>
          {stats.count > 0 && (
            <button type="button" onClick={onClearAll} style={mcStyles.clearBtn}>
              <Trash2 size={12} />
              Clear
            </button>
          )}
          {onToggleFullScreen && (
            <button type="button" onClick={onToggleFullScreen} title={isFullScreen ? 'Exit full screen' : 'Expand full screen'} style={mcStyles.headerBtn}>
              {isFullScreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              {isFullScreen ? 'Exit' : 'Expand'}
            </button>
          )}
        </div>
      </div>

      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, overflowX: 'auto', flexWrap: 'nowrap', scrollbarWidth: 'none', paddingBottom: 2 }}>
        <button
          type="button"
          onClick={onOpenRecents}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 8px', borderRadius: 6,
            border: showRecents ? '1px solid #008069' : '1px solid #E2E8F0',
            backgroundColor: showRecents ? '#E8FAF4' : '#F8FAFC',
            color: showRecents ? '#008069' : '#334155', fontWeight: showRecents ? 700 : 600,
            cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
          }}
        >
          <Clock size={12} />
          Recents
        </button>
        <button
          type="button"
          onClick={() => onNavigateFolder('')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 4, padding: '3px 7px', borderRadius: 6,
            border: !showRecents && currentFolder === '' ? '1px solid #008069' : '1px solid #E2E8F0',
            backgroundColor: !showRecents && currentFolder === '' ? '#E8FAF4' : '#F8FAFC',
            color: !showRecents && currentFolder === '' ? '#008069' : '#334155', fontWeight: 600,
            cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
          }}
        >
          <Home size={12} />
          Root
        </button>
        {!showRecents && breadcrumbs.map((seg, idx) => {
          const targetPath = breadcrumbs.slice(0, idx + 1).join('/');
          const isLast = idx === breadcrumbs.length - 1;
          return (
            <React.Fragment key={targetPath}>
              <ChevronRight size={13} color="#94A3B8" style={{ flexShrink: 0 }} />
              <button
                type="button"
                onClick={() => onNavigateFolder(targetPath)}
                style={{
                  padding: '3px 7px', borderRadius: 6, border: '1px solid #E2E8F0',
                  backgroundColor: isLast ? '#E8FAF4' : '#F8FAFC', color: isLast ? '#008069' : '#334155',
                  fontWeight: isLast ? 700 : 500, cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
                }}
              >
                {seg}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* View Toggle + Sort Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto', flexWrap: 'nowrap', scrollbarWidth: 'none' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', border: '1px solid #CBD5E1', borderRadius: 6, overflow: 'hidden', backgroundColor: '#FFFFFF', flexShrink: 0 }}>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            title="Grid view"
            aria-label="Grid view"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 7px', border: 'none', backgroundColor: viewMode === 'grid' ? '#E8FAF4' : '#FFFFFF', color: viewMode === 'grid' ? '#008069' : '#64748B', cursor: 'pointer' }}
          >
            <LayoutGrid size={13} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            title="List view"
            aria-label="List view"
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '4px 7px', border: 'none', borderLeft: '1px solid #E2E8F0', backgroundColor: viewMode === 'list' ? '#E8FAF4' : '#FFFFFF', color: viewMode === 'list' ? '#008069' : '#64748B', cursor: 'pointer' }}
          >
            <List size={13} />
          </button>
        </div>

        <ArrowDownUp size={12} color="#64748B" style={{ flexShrink: 0 }} />
        {SORT_OPTIONS.map((opt) => {
          const active = sortBy === opt.field && sortDir === opt.dir;
          return (
            <button
              key={opt.field}
              type="button"
              onClick={() => onChangeSort(opt.field, opt.dir)}
              style={{
                padding: '3px 8px', fontSize: 11, fontWeight: active ? 700 : 500, borderRadius: 999,
                border: active ? '1px solid #008069' : '1px solid #E2E8F0',
                backgroundColor: active ? '#E8FAF4' : '#FFFFFF', color: active ? '#008069' : '#475569',
                cursor: 'pointer', whiteSpace: 'nowrap', flexShrink: 0,
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {/* Search */}
      <div style={mcStyles.searchBox}>
        <Search size={14} color="#64748B" />
        <input
          type="text"
          value={search}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="Search all cached files by name, folder, or key..."
          style={mcStyles.searchInput}
        />
      </div>

      {/* Directory & Files */}
      <div
        onScroll={(e) => {
          if (!hasMore || isLoadingMore || !onLoadMore) return;
          const el = e.currentTarget;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < 180) onLoadMore();
        }}
        style={{ maxHeight: isFullScreen ? 'none' : 380, flex: isFullScreen ? 1 : undefined, minHeight: 0, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}
      >
        {!search.trim() && !showRecents && folders.length > 0 && (
          <MediaCacheFolderList folders={folders} viewMode={viewMode} isFullScreen={isFullScreen} onNavigateFolder={onNavigateFolder} />
        )}

        {items.length === 0 && (showRecents || folders.length === 0) ? (
          <div style={{ padding: 20, textAlign: 'center', fontSize: 12.5, color: '#64748B' }}>
            {isLoading ? 'Scanning local media cache...' : 'No cached media files in this view.'}
          </div>
        ) : items.length > 0 ? (
          <MediaCacheFileList items={items} viewMode={viewMode} isFullScreen={isFullScreen} copiedKey={copiedKey} onCopy={handleCopy} onRemoveItem={onRemoveItem} />
        ) : null}

        {items.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, padding: '8px 0 4px' }}>
            <span style={{ fontSize: 11, color: '#64748B' }}>
              Showing {items.length}{stats.count > 0 ? ` of ${stats.count}` : ''} files
            </span>
            {hasMore && onLoadMore && (
              <button
                type="button"
                onClick={onLoadMore}
                disabled={isLoadingMore}
                style={{ padding: '5px 14px', fontSize: 11.5, fontWeight: 600, borderRadius: 999, border: '1px solid #008069', backgroundColor: '#E8FAF4', color: '#008069', cursor: isLoadingMore ? 'not-allowed' : 'pointer' }}
              >
                {isLoadingMore ? 'Loading more...' : 'Load More'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
