import React, { useState } from 'react';
import { Database, Maximize2, Minimize2, Play, RefreshCw, Table2 } from 'lucide-react';
import type { DBExplorerEntry, DBQueryResult, DBScope } from '../hooks/useDatabaseExplorer';
import { DatabaseQueryResultTable } from './DatabaseQueryResultTable';

interface DatabaseExplorerCardProps {
  entries: DBExplorerEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  queryResult: DBQueryResult | null;
  isQuerying: boolean;
  onInspectTable: (scope: DBScope, tableName: string) => void;
  onRunSql: (scope: DBScope, sql: string) => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

export const DatabaseExplorerCard: React.FC<DatabaseExplorerCardProps> = ({
  entries,
  isLoading,
  onRefresh,
  queryResult,
  isQuerying,
  onInspectTable,
  onRunSql,
  isFullScreen = false,
  onToggleFullScreen,
}) => {
  const [sqlScope, setSqlScope] = useState<DBScope>('UserDB');
  const [sqlInput, setSqlInput] = useState('SELECT name, type FROM sqlite_master WHERE type IN (\'table\', \'view\') ORDER BY name');

  const handleSelectTable = (scope: DBScope, tableName: string) => {
    setSqlScope(scope);
    setSqlInput(`SELECT * FROM "${tableName}" LIMIT 25`);
    onInspectTable(scope, tableName);
  };

  return (
    <div data-testid="samwad-database-explorer">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 8,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
            fontSize: '0.82rem',
            fontWeight: 700,
            color: 'var(--text-primary, #1E293B)',
            textTransform: 'uppercase',
          }}
        >
          <Database size={16} color="var(--brand-primary, #008069)" />
          <span>Local Database Explorer</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            data-testid="db-explorer-refresh"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: '0.72rem',
              fontWeight: 600,
              color: 'var(--brand-primary, #008069)',
              backgroundColor: 'var(--surface-muted, #F1F5F9)',
              border: '1px solid var(--border-color, #CBD5E1)',
              borderRadius: 6,
              padding: '3px 8px',
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
            <span>{isLoading ? 'Inspecting...' : 'Refresh'}</span>
          </button>
          {onToggleFullScreen && (
            <button
              type="button"
              onClick={onToggleFullScreen}
              title={isFullScreen ? 'Exit full screen' : 'Expand full screen'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: '0.72rem',
                fontWeight: 600,
                color: '#0F172A',
                backgroundColor: '#FFFFFF',
                border: '1px solid var(--border-color, #CBD5E1)',
                borderRadius: 6,
                padding: '3px 8px',
                cursor: 'pointer',
              }}
            >
              {isFullScreen ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
              <span>{isFullScreen ? 'Exit Full' : 'Full Screen'}</span>
            </button>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {entries.map((entry) => (
          <div
            key={entry.scope}
            data-testid={`db-explorer-scope-${entry.scope.toLowerCase()}`}
            style={{
              backgroundColor: 'var(--surface-subtle, #F8FAFC)',
              padding: 10,
              borderRadius: 8,
              border: '1px solid var(--border-color, #E2E8F0)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-primary, #0F172A)' }}>
                {entry.scope} ({entry.dbName})
              </span>
              <span
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--brand-primary, #008069)',
                  backgroundColor: 'var(--brand-soft, #E8F5E9)',
                  padding: '1px 7px',
                  borderRadius: 6,
                  textTransform: 'uppercase',
                }}
              >
                {entry.platform}
              </span>
            </div>

            {entry.error ? (
              <div style={{ fontSize: '0.74rem', color: 'var(--text-danger, #DC2626)' }}>{entry.error}</div>
            ) : (
              <>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary, #475569)', marginBottom: 6 }}>
                  <div style={{ marginBottom: 4, fontWeight: 600 }}>Tables ({entry.tables.length}):</div>
                  {entry.tables.length === 0 ? (
                    <span>None</span>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {entry.tables.map((t) => {
                        const isSelected =
                          queryResult?.scope === entry.scope && queryResult?.tableName === t.name;
                        return (
                          <button
                            key={t.name}
                            type="button"
                            onClick={() => handleSelectTable(entry.scope, t.name)}
                            data-testid={`db-table-chip-${entry.scope.toLowerCase()}-${t.name}`}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              padding: '2px 8px',
                              borderRadius: 6,
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              cursor: 'pointer',
                              border: isSelected ? '1px solid #008069' : '1px solid #CBD5E1',
                              backgroundColor: isSelected ? '#D1FAE5' : '#FFFFFF',
                              color: isSelected ? '#065F46' : '#1E293B',
                            }}
                          >
                            <Table2 size={11} />
                            <span>{t.name}</span>
                            <span style={{ color: '#64748B', fontWeight: 500 }}>({t.rowCount})</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted, #64748B)' }}>
                  Migrations ({entry.migrations.length}):{' '}
                  {entry.migrations.length === 0
                    ? 'None'
                    : entry.migrations.map((m) => `${m.module}@v${m.version}`).join(', ')}
                </div>
              </>
            )}
          </div>
        ))}
      </div>

      {/* SQL Query Console */}
      <div
        style={{
          marginTop: 10,
          padding: 8,
          borderRadius: 8,
          border: '1px solid #CBD5E1',
          backgroundColor: '#FFFFFF',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
        }}
      >
        <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          {(['AppDB', 'TenantDB', 'UserDB'] as DBScope[]).map((scope) => (
            <button
              key={scope}
              type="button"
              onClick={() => setSqlScope(scope)}
              style={{
                padding: '2px 8px',
                fontSize: '0.7rem',
                fontWeight: 700,
                borderRadius: 5,
                border: sqlScope === scope ? '1px solid #008069' : '1px solid #E2E8F0',
                backgroundColor: sqlScope === scope ? '#E8F5E9' : '#F8FAFC',
                color: sqlScope === scope ? '#008069' : '#475569',
                cursor: 'pointer',
              }}
            >
              {scope}
            </button>
          ))}
          <span style={{ fontSize: '0.7rem', color: '#64748B', marginLeft: 'auto' }}>
            Click any table above or run SQL
          </span>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="text"
            value={sqlInput}
            onChange={(e) => setSqlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                onRunSql(sqlScope, sqlInput);
              }
            }}
            placeholder="SELECT * FROM samwad_threads LIMIT 25"
            data-testid="db-explorer-sql-input"
            style={{
              flex: 1,
              fontSize: '0.75rem',
              fontFamily: 'monospace',
              padding: '5px 8px',
              borderRadius: 6,
              border: '1px solid #CBD5E1',
              outline: 'none',
            }}
          />
          <button
            type="button"
            disabled={isQuerying || !sqlInput.trim()}
            onClick={() => onRunSql(sqlScope, sqlInput)}
            data-testid="db-explorer-sql-run"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              padding: '5px 10px',
              borderRadius: 6,
              border: 'none',
              backgroundColor: '#008069',
              color: '#FFFFFF',
              fontSize: '0.74rem',
              fontWeight: 600,
              cursor: isQuerying ? 'wait' : 'pointer',
            }}
          >
            <Play size={12} />
            <span>{isQuerying ? 'Running...' : 'Run'}</span>
          </button>
        </div>
      </div>

      {/* Query Results Grid */}
      {queryResult && <DatabaseQueryResultTable queryResult={queryResult} />}
    </div>
  );
};
