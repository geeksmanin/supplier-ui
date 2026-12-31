import React from 'react';
import { Check, ChevronRight, Copy, FileImage, Folder, Trash2 } from 'lucide-react';
import type { CachedMediaFolder } from '@geeksman/core-ui';
import type { MediaCacheItemWithPreview } from '../hooks/useMediaCacheExplorer';
import { mcStyles } from './MediaCacheExplorerCard.styles';

export function formatCacheBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MediaCacheFolderList: React.FC<{
  folders: CachedMediaFolder[];
  viewMode: 'grid' | 'list';
  isFullScreen: boolean;
  onNavigateFolder: (folderPath: string) => void;
}> = ({ folders, viewMode, isFullScreen, onNavigateFolder }) => (
  <div
    style={
      viewMode === 'grid'
        ? { display: 'grid', gridTemplateColumns: isFullScreen ? 'repeat(auto-fill, minmax(180px, 1fr))' : 'repeat(auto-fill, minmax(145px, 1fr))', gap: 8 }
        : { display: 'flex', flexDirection: 'column', gap: 6 }
    }
  >
    {folders.map((folder) =>
      viewMode === 'grid' ? (
        <button key={folder.folderPath} type="button" onClick={() => onNavigateFolder(folder.folderPath)} style={mcStyles.folderGridCard}>
          <Folder size={22} color="#008069" fill="#E8FAF4" />
          <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A', width: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {folder.name}
          </div>
          <div style={{ fontSize: 11, color: '#64748B' }}>
            {folder.fileCount} files · {formatCacheBytes(folder.totalBytes)}
          </div>
        </button>
      ) : (
        <button key={folder.folderPath} type="button" onClick={() => onNavigateFolder(folder.folderPath)} style={mcStyles.folderListCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
            <Folder size={18} color="#008069" fill="#E8FAF4" />
            <span style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A' }}>{folder.name}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
            <span style={{ fontSize: 11, color: '#64748B' }}>
              {folder.fileCount} files · {formatCacheBytes(folder.totalBytes)}
            </span>
            <ChevronRight size={14} color="#94A3B8" />
          </div>
        </button>
      )
    )}
  </div>
);

export const MediaCacheFileList: React.FC<{
  items: MediaCacheItemWithPreview[];
  viewMode: 'grid' | 'list';
  isFullScreen: boolean;
  copiedKey: string | null;
  onCopy: (val: string) => void;
  onRemoveItem: (cacheKey: string) => void;
}> = ({ items, viewMode, isFullScreen, copiedKey, onCopy, onRemoveItem }) => (
  <div
    style={
      viewMode === 'grid'
        ? { display: 'grid', gridTemplateColumns: isFullScreen ? 'repeat(auto-fill, minmax(125px, 1fr))' : 'repeat(auto-fill, minmax(105px, 1fr))', gap: 6 }
        : { display: 'flex', flexDirection: 'column', gap: 6 }
    }
  >
    {items.map((item) =>
      viewMode === 'grid' ? (
        <div key={item.cache_key} style={mcStyles.gridItemCard}>
          <div style={mcStyles.gridItemThumb}>
            {item.previewUrl ? (
              <img src={item.previewUrl} alt={item.file_name || item.local_path} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <FileImage size={26} color="#64748B" />
            )}
            <div style={{ position: 'absolute', top: 4, right: 4, display: 'flex', gap: 4 }}>
              <button type="button" title="Copy local path" onClick={() => onCopy(item.local_path)} style={mcStyles.iconBtn}>
                {copiedKey === item.local_path ? <Check size={12} color="#008069" /> : <Copy size={12} color="#475569" />}
              </button>
              <button type="button" title="Delete from cache" onClick={() => onRemoveItem(item.cache_key)} style={mcStyles.deleteBtn}>
                <Trash2 size={12} color="#DC2626" />
              </button>
            </div>
          </div>
          <div style={{ padding: '6px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <div style={{ fontSize: 11.5, fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.file_name || item.cache_key}>
              {item.file_name || item.cache_key}
            </div>
            <div style={{ fontSize: 10, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {formatCacheBytes(item.size_bytes)} · {new Date(item.last_accessed_at).toLocaleDateString()}
            </div>
          </div>
        </div>
      ) : (
        <div key={item.cache_key} style={mcStyles.listItemCard}>
          {item.previewUrl ? (
            <img src={item.previewUrl} alt={item.file_name || item.local_path} style={{ width: 42, height: 42, borderRadius: 6, objectFit: 'cover', border: '1px solid #E2E8F0', flexShrink: 0 }} />
          ) : (
            <div style={mcStyles.listThumbPlaceholder}>
              <FileImage size={18} color="#64748B" />
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0F172A', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={item.file_name || item.cache_key}>
              {item.file_name || item.cache_key}
            </div>
            <div style={{ fontSize: 11, color: '#64748B', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 2 }} title={item.local_path}>
              {item.folder_path || '/'}
            </div>
            <div style={{ fontSize: 10.5, color: '#475569', marginTop: 2 }}>
              {item.mime_type || 'unknown'} · {formatCacheBytes(item.size_bytes)} · {new Date(item.last_accessed_at).toLocaleString()}
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <button type="button" title="Copy local path" onClick={() => onCopy(item.local_path)} style={mcStyles.iconBtn}>
              {copiedKey === item.local_path ? <Check size={13} color="#008069" /> : <Copy size={13} color="#475569" />}
            </button>
            <button type="button" title="Delete from cache" onClick={() => onRemoveItem(item.cache_key)} style={mcStyles.deleteBtn}>
              <Trash2 size={13} color="#DC2626" />
            </button>
          </div>
        </div>
      )
    )}
  </div>
);
