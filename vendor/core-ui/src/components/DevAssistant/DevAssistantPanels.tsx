import React from 'react';
import { getCurrentUser } from '../../utils/auth';
import { formatBytes } from '../../utils/devStorageInspector';
import { useDevAssistant } from './useDevAssistant';

export type DevAssistantState = ReturnType<typeof useDevAssistant>;

export const DevAssistantPanels: React.FC<{ state: DevAssistantState }> = ({ state }) => {
  const {
    activeTab,
    appVersion,
    swInfo,
    bundleMetaVersion,
    refreshVersion,
    opfs,
    indexedDbs,
    selectedDbPath,
    tables,
    tablesError,
    querySql,
    setQuerySql,
    queryResult,
    isLoadingSqlite,
    isRunningQuery,
    refreshSqlite,
    selectOpfsDb,
    inspectTable,
    executeSql,
    mediaCache,
    filteredMedia,
    mediaSearch,
    setMediaSearch,
    isLoadingMedia,
    previewEntry,
    previewUrl,
    setIsClearMediaConfirmOpen,
    refreshMedia,
    openMediaPreview,
    closeMediaPreview,
    deleteMediaItem,
    crashes,
    filteredCrashes,
    crashFilter,
    setCrashFilter,
    expandedCrashId,
    setExpandedCrashId,
    triggerTestError,
    clearCrashes,
  } = state;

  const currentUser = getCurrentUser();

  return (
    <div className="gdev-body">
      {activeTab === 'version' && (
        <div className="gdev-stack">
          <div className="gdev-kpi-grid">
            <div className="gdev-kpi-card">
              <div className="gdev-kpi-label">Current App Version</div>
              <div className="gdev-kpi-value" data-testid="dev-assistant-web-version">
                {bundleMetaVersion || appVersion.webVersion}
              </div>
              <div className="gdev-kpi-sub">SW Cache: {appVersion.swCacheId}</div>
            </div>
            <div className="gdev-kpi-card">
              <div className="gdev-kpi-label">SQLite Storage Size</div>
              <div className="gdev-kpi-value" data-testid="dev-assistant-sqlite-size">
                {formatBytes(opfs?.sqliteBytes || 0)}
              </div>
              <div className="gdev-kpi-sub">
                {(opfs?.files.filter((f) => f.isSqlite).length || 0)} SQLite file(s)
              </div>
            </div>
            <div className="gdev-kpi-card">
              <div className="gdev-kpi-label">Cached Media Size</div>
              <div className="gdev-kpi-value" data-testid="dev-assistant-media-size">
                {formatBytes(mediaCache?.totalBytes || 0)}
              </div>
              <div className="gdev-kpi-sub">{mediaCache?.entries.length || 0} cached item(s)</div>
            </div>
            <div className="gdev-kpi-card">
              <div className="gdev-kpi-label">Crashes &amp; Errors</div>
              <div
                className="gdev-kpi-value"
                style={{ color: crashes.length > 0 ? '#DC2626' : '#059669' }}
                data-testid="dev-assistant-crash-count"
              >
                {crashes.length}
              </div>
              <div className="gdev-kpi-sub">Captured in browser</div>
            </div>
          </div>

          <div className="gdev-section">
            <div className="gdev-section-head">
              <strong>Runtime &amp; Version Details</strong>
              <button type="button" className="gdev-btn-sm" onClick={refreshVersion}>
                Refresh
              </button>
            </div>
            <div className="gdev-kv-grid">
              <div><span>Platform:</span> <strong>{appVersion.activePlatform.toUpperCase()}</strong></div>
              <div><span>Web Version:</span> <strong>{appVersion.webVersion}</strong></div>
              <div><span>Bundle Meta:</span> <strong>{bundleMetaVersion || 'N/A'}</strong></div>
              <div><span>Android Shell:</span> <strong>{appVersion.androidVersion || 'Web'} {appVersion.androidBuild ? `(#${appVersion.androidBuild})` : ''}</strong></div>
              <div><span>Desktop Shell:</span> <strong>{appVersion.desktopVersion || 'N/A'}</strong></div>
              <div><span>Backend API:</span> <strong>{appVersion.backendVersion?.version || appVersion.backendVersion?.commit_hash?.slice(0, 8) || 'Unknown'}</strong></div>
              <div><span>Tenant:</span> <strong>{currentUser?.tenantCode || localStorage.getItem('tenant_code') || 'N/A'}</strong></div>
              <div><span>Branch:</span> <strong>{localStorage.getItem('active_branch_code') || 'Default'}</strong></div>
              <div><span>SW Controller:</span> <strong>{swInfo.controllerUrl ? 'Active' : 'None'}</strong></div>
              <div><span>Online:</span> <strong>{typeof navigator !== 'undefined' && navigator.onLine ? 'Online' : 'Offline'}</strong></div>
            </div>
            {opfs?.storageQuota && opfs.storageQuota.quota > 0 && (
              <div style={{ marginTop: '10px', fontSize: '12px', color: '#475569' }}>
                Browser Storage Quota: <strong>{formatBytes(opfs.storageQuota.usage)}</strong> / {formatBytes(opfs.storageQuota.quota)}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'sqlite' && (
        <div className="gdev-stack">
          <div className="gdev-section">
            <div className="gdev-section-head">
              <strong>OPFS SQLite Databases ({formatBytes(opfs?.sqliteBytes || 0)})</strong>
              <button type="button" className="gdev-btn-sm" onClick={refreshSqlite} disabled={isLoadingSqlite}>
                {isLoadingSqlite ? 'Scanning...' : 'Rescan'}
              </button>
            </div>
            {opfs?.error && <div className="gdev-alert-warn">{opfs.error}</div>}
            {!opfs?.files.length ? (
              <div className="gdev-empty">
                No OPFS files found in this browser origin yet. Total OPFS: {formatBytes(opfs?.totalBytes || 0)}.
              </div>
            ) : (
              <div className="gdev-list">
                {opfs.files.map((file) => (
                  <div
                    key={file.path}
                    className={`gdev-list-row ${selectedDbPath === file.path ? 'selected' : ''}`}
                  >
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '12px', wordBreak: 'break-all' }}>
                        {file.path}
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        {file.kind.toUpperCase()} • {formatBytes(file.size)}
                      </div>
                    </div>
                    {file.kind === 'db' && (
                      <button
                        type="button"
                        className="gdev-btn-sm"
                        onClick={() => selectOpfsDb(file.path)}
                      >
                        {selectedDbPath === file.path ? 'Selected' : 'Explore'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedDbPath && (
            <div className="gdev-section">
              <div className="gdev-section-head">
                <strong>Explorer: {selectedDbPath}</strong>
                <span style={{ fontSize: '11px', color: '#64748B' }}>{tables.length} table(s)</span>
              </div>
              {tablesError && <div className="gdev-alert-warn">{tablesError}</div>}
              {tables.length > 0 && (
                <div className="gdev-pill-wrap">
                  {tables.map((t) => (
                    <button
                      key={t.name}
                      type="button"
                      className="gdev-pill"
                      onClick={() => inspectTable(t.name)}
                    >
                      {t.name} ({t.rowCount >= 0 ? t.rowCount : '?'})
                    </button>
                  ))}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                <textarea
                  rows={3}
                  value={querySql}
                  onChange={(e) => setQuerySql(e.target.value)}
                  className="gdev-sql-input"
                  placeholder="SELECT * FROM sqlite_master;"
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#64748B' }}>
                    {queryResult ? `${queryResult.rows.length} row(s) in ${queryResult.durationMs}ms` : 'Max 200 rows'}
                  </span>
                  <button
                    type="button"
                    className="gdev-btn-primary"
                    onClick={() => executeSql()}
                    disabled={isRunningQuery}
                  >
                    {isRunningQuery ? 'Running...' : 'Run SQL'}
                  </button>
                </div>
              </div>

              {queryResult?.error && <div className="gdev-alert-err">{queryResult.error}</div>}
              {queryResult && !queryResult.error && queryResult.columns.length > 0 && (
                <div className="gdev-table-wrap">
                  <table className="gdev-table">
                    <thead>
                      <tr>
                        {queryResult.columns.map((col) => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {queryResult.rows.map((row, idx) => (
                        <tr key={`row-${idx}`}>
                          {queryResult.columns.map((col) => (
                            <td key={col}>
                              {row[col] === null || row[col] === undefined ? 'NULL' : String(row[col])}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div className="gdev-section">
            <div className="gdev-section-head">
              <strong>IndexedDB Stores ({indexedDbs.length})</strong>
            </div>
            {indexedDbs.length === 0 ? (
              <div className="gdev-empty">No IndexedDB databases reported by browser.</div>
            ) : (
              <div className="gdev-list">
                {indexedDbs.map((db) => (
                  <div key={db.name} className="gdev-list-row">
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '12px' }}>
                        {db.name} <span style={{ color: '#64748B', fontWeight: 400 }}>v{db.version}</span>
                      </div>
                      <div style={{ fontSize: '11px', color: '#64748B' }}>
                        {db.stores.map((s) => `${s.name}: ${s.count}`).join(' • ') || 'No object stores'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'media' && (
        <div className="gdev-stack">
          <div className="gdev-section">
            <div className="gdev-section-head">
              <strong>Cached Media ({formatBytes(mediaCache?.totalBytes || 0)})</strong>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="gdev-btn-sm" onClick={refreshMedia} disabled={isLoadingMedia}>
                  {isLoadingMedia ? 'Loading...' : 'Refresh'}
                </button>
                <button
                  type="button"
                  className="gdev-btn-danger-sm"
                  onClick={() => setIsClearMediaConfirmOpen(true)}
                  disabled={!mediaCache?.entries.length}
                >
                  Clear All
                </button>
              </div>
            </div>
            <div style={{ fontSize: '11px', color: '#64748B', marginBottom: '8px' }}>
              IndexedDB: {mediaCache?.idbCount || 0} ({formatBytes(mediaCache?.idbBytes || 0)}) • CacheStorage: {mediaCache?.cacheCount || 0} ({formatBytes(mediaCache?.cacheBytes || 0)})
            </div>
            <input
              type="text"
              value={mediaSearch}
              onChange={(e) => setMediaSearch(e.target.value)}
              placeholder="Filter cached media by key, URL, or MIME type..."
              className="gdev-input"
            />
          </div>

          {previewEntry && (
            <div className="gdev-section">
              <div className="gdev-section-head">
                <strong>Preview: {previewEntry.key}</strong>
                <button type="button" className="gdev-btn-sm" onClick={closeMediaPreview}>Close</button>
              </div>
              {previewUrl && previewEntry.mimeType.startsWith('image/') ? (
                <img
                  src={previewUrl}
                  alt={previewEntry.key}
                  style={{ maxHeight: '180px', borderRadius: '8px', objectFit: 'contain', background: '#0F172A' }}
                />
              ) : (
                <div className="gdev-empty">Preview unavailable for {previewEntry.mimeType}</div>
              )}
            </div>
          )}

          {filteredMedia.length === 0 ? (
            <div className="gdev-empty">No cached media items match the current filter.</div>
          ) : (
            <div className="gdev-list">
              {filteredMedia.slice(0, 100).map((item) => (
                <div key={item.id} className="gdev-list-row">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '12px', wordBreak: 'break-all' }}>{item.key}</div>
                    <div style={{ fontSize: '11px', color: '#64748B' }}>
                      {item.source} ({item.cacheName}) • {item.mimeType} • {formatBytes(item.size)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                    {item.mimeType.startsWith('image/') && (
                      <button type="button" className="gdev-btn-sm" onClick={() => openMediaPreview(item)}>
                        View
                      </button>
                    )}
                    <button type="button" className="gdev-btn-danger-sm" onClick={() => deleteMediaItem(item)}>
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'crashes' && (
        <div className="gdev-stack">
          <div className="gdev-section">
            <div className="gdev-section-head">
              <strong>App Crashes &amp; Runtime Errors ({crashes.length})</strong>
              <div style={{ display: 'flex', gap: '6px' }}>
                <button type="button" className="gdev-btn-sm" onClick={triggerTestError}>
                  + Test Error
                </button>
                <button type="button" className="gdev-btn-danger-sm" onClick={clearCrashes} disabled={!crashes.length}>
                  Clear
                </button>
              </div>
            </div>
            <div className="gdev-pill-wrap">
              {(['all', 'crash', 'error', 'rejection', 'console_error'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  className={`gdev-pill ${crashFilter === kind ? 'active' : ''}`}
                  onClick={() => setCrashFilter(kind)}
                >
                  {kind === 'all' ? 'All' : kind.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {filteredCrashes.length === 0 ? (
            <div className="gdev-empty">No crashes or errors captured in this browser.</div>
          ) : (
            <div className="gdev-list">
              {filteredCrashes.map((entry) => {
                const isExpanded = expandedCrashId === entry.id;
                return (
                  <div key={entry.id} className="gdev-crash-card" data-testid="dev-assistant-crash-entry">
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', cursor: 'pointer' }}
                      onClick={() => setExpandedCrashId(isExpanded ? null : entry.id)}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                          <span className={`gdev-badge gdev-badge-${entry.kind}`}>{entry.kind}</span>
                          <span style={{ fontSize: '11px', color: '#64748B' }}>
                            {new Date(entry.timestamp).toLocaleTimeString()} • v{entry.appVersion}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 600, color: '#0F172A', wordBreak: 'break-word' }}>
                          {entry.message}
                        </div>
                      </div>
                      <span style={{ fontSize: '11px', color: '#64748B' }}>{isExpanded ? '▲' : '▼'}</span>
                    </div>
                    {isExpanded && (
                      <div style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid #E2E8F0' }}>
                        {entry.source && (
                          <div style={{ fontSize: '11px', color: '#475569', marginBottom: '4px' }}>
                            <strong>Source:</strong> {entry.source}
                          </div>
                        )}
                        <div style={{ fontSize: '11px', color: '#475569', marginBottom: '6px', wordBreak: 'break-all' }}>
                          <strong>URL:</strong> {entry.url}
                        </div>
                        {entry.stack && <pre className="gdev-pre">{entry.stack}</pre>}
                        {entry.componentStack && <pre className="gdev-pre">{entry.componentStack}</pre>}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
