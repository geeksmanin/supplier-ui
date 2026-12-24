import React, { useState } from 'react';
import { Database, HardDrive } from 'lucide-react';
import { useStorageExplorer } from './useStorageExplorer';
import { DatabaseExplorerView } from './DatabaseExplorerView';
import { MediaCacheExplorerView } from './MediaCacheExplorerView';

export const StorageExplorerPanel: React.FC = () => {
  const [tab, setTab] = useState<'db' | 'media'>('db');
  const explorer = useStorageExplorer();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div style={{ display: 'flex', gap: '0.4rem' }}>
        <button
          type="button"
          onClick={() => setTab('db')}
          style={{
            flex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
            padding: '0.4rem 0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
            background: tab === 'db' ? 'var(--color-primary, #2563eb)' : 'transparent',
            color: tab === 'db' ? 'var(--text-inverse, #ffffff)' : 'inherit',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <Database size={13} />
          SQLite Databases
        </button>
        <button
          type="button"
          onClick={() => setTab('media')}
          style={{
            flex: 1,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.35rem',
            padding: '0.4rem 0.75rem',
            borderRadius: 8,
            border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
            background: tab === 'media' ? 'var(--color-primary, #2563eb)' : 'transparent',
            color: tab === 'media' ? 'var(--text-inverse, #ffffff)' : 'inherit',
            fontSize: '0.78rem',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          <HardDrive size={13} />
          Media Cache
        </button>
      </div>

      {tab === 'db' ? (
        <DatabaseExplorerView
          entries={explorer.entries}
          isLoading={explorer.isLoadingDB}
          onRefresh={explorer.refreshDB}
          queryResult={explorer.queryResult}
          isQuerying={explorer.isQuerying}
          onInspectTable={explorer.inspectTable}
          onRunSql={explorer.runSql}
        />
      ) : (
        <MediaCacheExplorerView
          currentFolder={explorer.currentFolder}
          onNavigateFolder={explorer.setCurrentFolder}
          folders={explorer.folders}
          items={explorer.mediaItems}
          stats={explorer.mediaStats}
          search={explorer.mediaSearch}
          onChangeSearch={explorer.setMediaSearch}
          isLoading={explorer.isLoadingMedia}
          onRefresh={explorer.refreshMedia}
          onDelete={explorer.deleteMedia}
          onClearAll={explorer.clearAllMedia}
        />
      )}
    </div>
  );
};
