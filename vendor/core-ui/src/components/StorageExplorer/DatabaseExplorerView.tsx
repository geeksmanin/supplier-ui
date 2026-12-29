import React, { useEffect, useState } from 'react';
import { Database, Play, RefreshCw, Table2 } from 'lucide-react';
import type { DBExplorerEntry, DBQueryResult, DBScope } from './useStorageExplorer';

interface DatabaseExplorerViewProps {
  entries: DBExplorerEntry[];
  isLoading: boolean;
  onRefresh: () => void;
  queryResult: DBQueryResult | null;
  isQuerying: boolean;
  onInspectTable: (scope: DBScope, tableName: string) => void;
  onRunSql: (scope: DBScope, sql: string) => void;
}

function formatCellValue(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

export const DatabaseExplorerView: React.FC<DatabaseExplorerViewProps> = ({
  entries,
  isLoading,
  onRefresh,
  queryResult,
  isQuerying,
  onInspectTable,
  onRunSql,
}) => {
  const [selectedScope, setSelectedScope] = useState<DBScope>('AppDB');
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [sqlInput, setSqlInput] = useState(
    "SELECT name, type FROM sqlite_master WHERE type IN ('table', 'view') ORDER BY name"
  );

  // Auto-select first available DB if current selection is missing
  useEffect(() => {
    if (entries.length > 0 && !entries.some((e) => e.scope === selectedScope)) {
      setSelectedScope(entries[0].scope);
    }
  }, [entries, selectedScope]);

  const activeEntry = entries.find((e) => e.scope === selectedScope) || entries[0];

  // Auto-inspect first table when switching databases
  useEffect(() => {
    if (!activeEntry || activeEntry.error || activeEntry.tables.length === 0) return;
    if (!activeEntry.tables.some((t) => t.name === selectedTable)) {
      const first = activeEntry.tables[0].name;
      setSelectedTable(first);
      onInspectTable(activeEntry.scope, first);
    }
  }, [activeEntry, selectedTable, onInspectTable]);

  const handleSelectDb = (scope: DBScope) => {
    setSelectedScope(scope);
    setSelectedTable('');
  };

  const handleSelectTable = (tableName: string) => {
    setSelectedTable(tableName);
    setSqlInput(`SELECT * FROM "${tableName.replace(/"/g, '""')}" LIMIT 50`);
    onInspectTable(selectedScope, tableName);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
      {/* 1. Database Selector Bar */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
        {entries.map((entry) => {
          const isActive = entry.scope === activeEntry?.scope;
          return (
            <button
              key={entry.scope}
              type="button"
              onClick={() => handleSelectDb(entry.scope)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.35rem 0.65rem',
                borderRadius: 8,
                border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
                background: isActive ? 'var(--color-primary, #2563eb)' : 'transparent',
                color: isActive ? 'var(--text-inverse, #ffffff)' : 'inherit',
                fontSize: '0.74rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Database size={12} />
              <span>{entry.scope}</span>
              <span style={{ opacity: 0.75, fontSize: '0.68rem' }}>
                ({entry.tables.length})
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onRefresh}
          disabled={isLoading}
          style={{
            marginLeft: 'auto',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.3rem',
            padding: '0.3rem 0.55rem',
            borderRadius: 6,
            border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
            background: 'transparent',
            color: 'inherit',
            fontSize: '0.72rem',
            cursor: 'pointer',
          }}
        >
          <RefreshCw size={11} />
          {isLoading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {activeEntry && (
        <div style={{ fontSize: '0.71rem', opacity: 0.75 }}>
          DB: <strong>{activeEntry.dbName}</strong> • Driver: <strong>{activeEntry.platform}</strong>
          {activeEntry.error ? ` • Error: ${activeEntry.error}` : ''}
        </div>
      )}

      {/* 2. Split Master-Detail: Left Vertical Tables List | Right Data Grid */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '175px 1fr',
          gap: '0.65rem',
          minHeight: 280,
          maxHeight: 360,
        }}
      >
        {/* Left Vertical Tables Column */}
        <div
          style={{
            border: '1px solid var(--border-color, rgba(148,163,184,0.25))',
            borderRadius: 8,
            overflowY: 'auto',
            padding: '0.35rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.2rem',
          }}
        >
          <div style={{ fontSize: '0.68rem', fontWeight: 700, opacity: 0.65, padding: '0.2rem 0.35rem' }}>
            TABLES
          </div>
          {!activeEntry || activeEntry.tables.length === 0 ? (
            <div style={{ fontSize: '0.72rem', opacity: 0.65, padding: '0.35rem' }}>No tables</div>
          ) : (
            activeEntry.tables.map((t) => {
              const active = t.name === selectedTable;
              return (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => handleSelectTable(t.name)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.3rem',
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.35rem 0.45rem',
                    borderRadius: 6,
                    border: 'none',
                    background: active ? 'var(--color-primary, #2563eb)' : 'transparent',
                    color: active ? 'var(--text-inverse, #ffffff)' : 'inherit',
                    fontSize: '0.72rem',
                    fontWeight: active ? 600 : 500,
                    cursor: 'pointer',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', overflow: 'hidden' }}>
                    <Table2 size={11} style={{ flexShrink: 0 }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {t.name}
                    </span>
                  </span>
                  <span style={{ opacity: 0.75, fontSize: '0.68rem', flexShrink: 0 }}>{t.rowCount}</span>
                </button>
              );
            })
          )}
        </div>

        {/* Right Data & SQL Pane */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.45rem',
            minWidth: 0,
            overflow: 'hidden',
          }}
        >
          <div style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
            <input
              type="text"
              value={sqlInput}
              onChange={(e) => setSqlInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  onRunSql(selectedScope, sqlInput);
                }
              }}
              placeholder="SELECT * FROM ..."
              style={{
                flex: 1,
                padding: '0.35rem 0.5rem',
                borderRadius: 6,
                border: '1px solid var(--border-color, rgba(148,163,184,0.3))',
                background: 'transparent',
                color: 'inherit',
                fontFamily: 'monospace',
                fontSize: '0.72rem',
              }}
            />
            <button
              type="button"
              onClick={() => onRunSql(selectedScope, sqlInput)}
              disabled={isQuerying}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.35rem 0.6rem',
                borderRadius: 6,
                border: 'none',
                background: 'var(--color-primary, #2563eb)',
                color: 'var(--text-inverse, #ffffff)',
                fontSize: '0.72rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Play size={11} />
              {isQuerying ? '...' : 'Run'}
            </button>
          </div>

          <div
            style={{
              flex: 1,
              border: '1px solid var(--border-color, rgba(148,163,184,0.25))',
              borderRadius: 8,
              overflow: 'auto',
              fontSize: '0.71rem',
            }}
          >
            {!queryResult ? (
              <div style={{ padding: '0.75rem', opacity: 0.7 }}>Select a table on the left to inspect its rows.</div>
            ) : queryResult.error ? (
              <div style={{ padding: '0.75rem', color: 'var(--color-danger, #ef4444)' }}>{queryResult.error}</div>
            ) : queryResult.rows.length === 0 ? (
              <div style={{ padding: '0.75rem', opacity: 0.7 }}>
                0 rows ({queryResult.durationMs}ms)
              </div>
            ) : (
              <div style={{ minWidth: 'max-content' }}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${queryResult.columns.length}, minmax(110px, 1fr))`,
                    position: 'sticky',
                    top: 0,
                    backgroundColor: 'var(--bg-muted, #f1f5f9)',
                    borderBottom: '1px solid var(--border-color, rgba(148,163,184,0.3))',
                    fontWeight: 700,
                  }}
                >
                  {queryResult.columns.map((col) => (
                    <div
                      key={col}
                      style={{ padding: '0.35rem 0.5rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    >
                      {col}
                    </div>
                  ))}
                </div>
                {queryResult.rows.map((row, idx) => (
                  <div
                    key={`${queryResult.tableName || 'sql'}-${idx}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: `repeat(${queryResult.columns.length}, minmax(110px, 1fr))`,
                      borderBottom: '1px solid var(--border-color, rgba(148,163,184,0.15))',
                    }}
                  >
                    {queryResult.columns.map((col) => (
                      <div
                        key={col}
                        title={formatCellValue(row[col])}
                        style={{
                          padding: '0.3rem 0.5rem',
                          fontFamily: 'monospace',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {formatCellValue(row[col])}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
