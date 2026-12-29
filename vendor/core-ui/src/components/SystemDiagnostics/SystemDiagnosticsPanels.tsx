import React from 'react';
import { Trash2 } from 'lucide-react';
import type {
  DiagnosticDBEntry,
  DiagnosticDBScope,
  DiagnosticOtaInfo,
  DiagnosticQueryResult,
} from '../../hooks/useSystemDiagnostics';
import type { CachedMediaEntry } from '../../utils/mediaCache';

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const OtaDiagnosticsPanel: React.FC<{
  appVersion: string;
  cacheId: string;
  otaInfo: DiagnosticOtaInfo;
  onTriggerOtaCheck: () => void;
  onPurgeSW: () => void;
}> = ({ appVersion, cacheId, otaInfo, onTriggerOtaCheck, onPurgeSW }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '0.6rem' }}>
      <div style={{ padding: '0.65rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
        <div style={{ color: '#64748b', fontSize: '0.7rem' }}>App Version / Cache ID</div>
        <div style={{ fontWeight: 700 }}>{appVersion} ({cacheId})</div>
      </div>
      <div style={{ padding: '0.65rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
        <div style={{ color: '#64748b', fontSize: '0.7rem' }}>Native Shell / SW Disabled</div>
        <div style={{ fontWeight: 700 }}>{otaInfo.nativeShell} / {String(otaInfo.disableSW)}</div>
      </div>
      <div style={{ padding: '0.65rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
        <div style={{ color: '#64748b', fontSize: '0.7rem' }}>Active OTA Bundle SHA</div>
        <div style={{ fontFamily: 'monospace', fontWeight: 700, wordBreak: 'break-all' }}>
          {otaInfo.activeBundleSha || 'embedded dist'}
        </div>
      </div>
    </div>

    <div style={{ padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
      <div style={{ fontWeight: 700, marginBottom: '0.4rem' }}>
        Service Workers ({otaInfo.swRegistrations.length}) &amp; CacheStorage ({otaInfo.cacheStorageKeys.length})
      </div>
      {otaInfo.swRegistrations.length === 0 ? (
        <div style={{ color: '#64748b', fontSize: '0.75rem' }}>No active Service Worker registrations.</div>
      ) : (
        otaInfo.swRegistrations.map((sw) => (
          <div key={sw.scope} style={{ fontFamily: 'monospace', fontSize: '0.72rem', marginBottom: '0.25rem' }}>
            {sw.scope} → {sw.activeScript || sw.waitingScript || 'installing'}
          </div>
        ))
      )}
      {otaInfo.cacheStorageKeys.length > 0 && (
        <div style={{ marginTop: '0.4rem', fontSize: '0.72rem', color: '#475569' }}>
          Caches: {otaInfo.cacheStorageKeys.join(', ')}
        </div>
      )}
    </div>

    <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
      <button
        type="button"
        onClick={onTriggerOtaCheck}
        style={{
          padding: '8px 14px',
          borderRadius: '8px',
          border: 'none',
          backgroundColor: '#2563eb',
          color: '#ffffff',
          fontWeight: 700,
          fontSize: '0.78rem',
          cursor: 'pointer',
        }}
      >
        Check OTA Update Now
      </button>
      <button
        type="button"
        onClick={onPurgeSW}
        style={{
          padding: '8px 14px',
          borderRadius: '8px',
          border: '1px solid #fecaca',
          backgroundColor: '#fef2f2',
          color: '#b91c1c',
          fontWeight: 700,
          fontSize: '0.78rem',
          cursor: 'pointer',
        }}
      >
        Unregister SW &amp; Clear CacheStorage
      </button>
    </div>
  </div>
);

export const SqliteDiagnosticsPanel: React.FC<{
  dbEntries: DiagnosticDBEntry[];
  queryResult: DiagnosticQueryResult | null;
  isQuerying: boolean;
  onInspectTable: (scope: DiagnosticDBScope, tableName: string) => void;
}> = ({ dbEntries, queryResult, isQuerying, onInspectTable }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    {dbEntries.map((db) => (
      <div key={db.scope} style={{ border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.75rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
          <span style={{ fontWeight: 800 }}>{db.scope} ({db.dbName})</span>
          <span style={{ fontSize: '0.72rem', color: '#64748b' }}>
            {db.platform} • {db.tables.length} tables
          </span>
        </div>
        {db.error ? (
          <div style={{ color: '#b91c1c', fontSize: '0.75rem' }}>{db.error}</div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
            {db.tables.map((t) => (
              <button
                key={`${db.scope}-${t.name}`}
                type="button"
                onClick={() => onInspectTable(db.scope, t.name)}
                style={{
                  padding: '4px 8px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  fontSize: '0.72rem',
                  cursor: 'pointer',
                }}
              >
                {t.name} ({t.rowCount})
              </button>
            ))}
          </div>
        )}
      </div>
    ))}

    {queryResult && (
      <div style={{ border: '1px solid #cbd5e1', borderRadius: '10px', padding: '0.75rem', backgroundColor: '#f8fafc' }}>
        <div style={{ fontWeight: 700, marginBottom: '0.35rem' }}>
          {queryResult.scope} → {queryResult.tableName} ({queryResult.rows.length} rows, {queryResult.durationMs} ms)
          {isQuerying ? ' ...' : ''}
        </div>
        {queryResult.error ? (
          <div style={{ color: '#b91c1c' }}>{queryResult.error}</div>
        ) : (
          <pre style={{ margin: 0, maxHeight: '220px', overflow: 'auto', fontSize: '0.7rem' }}>
            {JSON.stringify(queryResult.rows, null, 2)}
          </pre>
        )}
      </div>
    )}
  </div>
);

export const MediaDiagnosticsPanel: React.FC<{
  mediaStats: { count: number; totalBytes: number; driver: string };
  mediaItems: CachedMediaEntry[];
  onPurgeMedia: () => void;
}> = ({ mediaStats, mediaItems, onPurgeMedia }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', border: '1px solid #e2e8f0', borderRadius: '10px' }}>
      <div>
        <div style={{ fontWeight: 800 }}>Media Cache ({mediaStats.driver})</div>
        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
          {mediaStats.count} cached items • {formatBytes(mediaStats.totalBytes)}
        </div>
      </div>
      <button
        type="button"
        onClick={onPurgeMedia}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '0.35rem',
          padding: '6px 12px',
          borderRadius: '8px',
          border: '1px solid #fecaca',
          backgroundColor: '#fef2f2',
          color: '#b91c1c',
          fontSize: '0.75rem',
          fontWeight: 700,
          cursor: 'pointer',
        }}
      >
        <Trash2 size={13} /> Clear Media Cache
      </button>
    </div>

    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
      {mediaItems.length === 0 ? (
        <div style={{ color: '#64748b', fontSize: '0.75rem' }}>No cached media items found.</div>
      ) : (
        mediaItems.map((item) => (
          <div
            key={item.cache_key}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.5rem 0.65rem',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              fontSize: '0.74rem',
            }}
          >
            <span style={{ fontFamily: 'monospace', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '70%' }}>
              {item.local_path || item.cache_key}
            </span>
            <span style={{ color: '#64748b' }}>
              {item.mime_type} • {formatBytes(item.size_bytes)}
            </span>
          </div>
        ))
      )}
    </div>
  </div>
);
