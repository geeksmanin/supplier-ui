import React from 'react';
import { Folder, HardDrive, Home, RefreshCw, Trash2 } from 'lucide-react';
import type { CachedMediaEntry, CachedMediaFolder } from '../../utils/mediaCache';

interface MediaCacheExplorerViewProps {
  currentFolder: string;
  onNavigateFolder: (folder: string) => void;
  folders: CachedMediaFolder[];
  items: CachedMediaEntry[];
  stats: { count: number; totalBytes: number; driver: string };
  search: string;
  onChangeSearch: (q: string) => void;
  isLoading: boolean;
  onRefresh: () => void;
  onDelete: (localPath: string) => void;
  onClearAll: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const MediaCacheExplorerView: React.FC<MediaCacheExplorerViewProps> = ({
  currentFolder,
  onNavigateFolder,
  folders,
  items,
  stats,
  search,
  onChangeSearch,
  isLoading,
  onRefresh,
  onDelete,
  onClearAll,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontWeight: 600 }}>
          <HardDrive size={14} />
          <span>
            {stats.count} files • {formatBytes(stats.totalBytes)} ({stats.driver})
          </span>
        </div>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.25rem 0.5rem',
              borderRadius: 6,
              border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
              background: 'transparent',
              color: 'inherit',
              fontSize: '0.72rem',
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={11} />
            Refresh
          </button>
          <button
            type="button"
            onClick={onClearAll}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.25rem',
              padding: '0.25rem 0.5rem',
              borderRadius: 6,
              border: '1px solid var(--color-danger, #ef4444)',
              background: 'transparent',
              color: 'var(--color-danger, #ef4444)',
              fontSize: '0.72rem',
              cursor: 'pointer',
            }}
          >
            <Trash2 size={11} />
            Clear
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
        <button
          type="button"
          onClick={() => onNavigateFolder('')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.25rem 0.5rem',
            borderRadius: 6,
            border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
            background: 'transparent',
            color: 'inherit',
            fontSize: '0.72rem',
            cursor: 'pointer',
          }}
        >
          <Home size={11} />
          <span>{currentFolder || 'Root'}</span>
        </button>
        <input
          type="text"
          value={search}
          onChange={(e) => onChangeSearch(e.target.value)}
          placeholder="Filter cached files..."
          style={{
            flex: 1,
            padding: '0.3rem 0.55rem',
            borderRadius: 6,
            border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
            background: 'transparent',
            color: 'inherit',
            fontSize: '0.74rem',
          }}
        />
      </div>

      {folders.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {folders.map((f) => (
            <button
              key={f.folderPath}
              type="button"
              onClick={() => onNavigateFolder(f.folderPath)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.2rem 0.5rem',
                borderRadius: 6,
                border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
                background: 'transparent',
                color: 'inherit',
                fontSize: '0.72rem',
                cursor: 'pointer',
              }}
            >
              <Folder size={11} />
              <span>{f.name}</span>
              <span style={{ opacity: 0.7 }}>({f.fileCount})</span>
            </button>
          ))}
        </div>
      )}

      <div style={{ maxHeight: 220, overflow: 'auto', display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
        {items.length === 0 ? (
          <div style={{ fontSize: '0.75rem', opacity: 0.7 }}>No cached media items in this folder.</div>
        ) : (
          items.map((item) => (
            <div
              key={item.local_path}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.35rem 0.5rem',
                borderRadius: 6,
                border: '1px solid var(--border-color, rgba(148,163,184,0.2))',
                fontSize: '0.72rem',
              }}
            >
              <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '75%' }}>
                <div style={{ fontWeight: 600 }}>{item.file_name || item.local_path}</div>
                <div style={{ opacity: 0.7 }}>{formatBytes(item.size_bytes)} • {item.mime_type}</div>
              </div>
              <button
                type="button"
                onClick={() => onDelete(item.local_path)}
                aria-label="Delete cached file"
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-danger, #ef4444)',
                  cursor: 'pointer',
                  padding: 4,
                }}
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
