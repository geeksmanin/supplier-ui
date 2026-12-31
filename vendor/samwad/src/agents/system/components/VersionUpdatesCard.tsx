import React, { useCallback, useEffect, useState } from 'react';
import { Sparkles, RefreshCw, PackageCheck, ChevronDown, ChevronRight, ArrowUpCircle } from 'lucide-react';
import { useSamwadUpdater } from '../../../hooks/useSamwadUpdater';

declare const __APP_VERSION__: string | undefined;

interface VersionUpdatesCardProps {
  version?: string;
  channel?: string;
  isCheckingUpdate: boolean;
  onCheckUpdates: () => void;
}

interface CacheBucketInfo {
  name: string;
  urls: string[];
}

export const VersionUpdatesCard: React.FC<VersionUpdatesCardProps> = ({
  version,
  channel,
  isCheckingUpdate,
  onCheckUpdates,
}) => {
  const {
    currentVersion,
    updateAvailable,
    newVersion,
    downloadProgress,
    applyUpdate,
    fetchVersionJson,
    checkForUpdates,
  } = useSamwadUpdater();

  const [remoteMeta, setRemoteMeta] = useState<any>(null);
  const [swState, setSwState] = useState<{ active?: string; waiting?: string; installing?: string }>({});
  const [nativeStatus, setNativeStatus] = useState<{ activeSha?: string; activePath?: string; isCustomBundle?: boolean } | null>(null);
  const [cacheBuckets, setCacheBuckets] = useState<CacheBucketInfo[]>([]);
  const [expandedBucket, setExpandedBucket] = useState<string | null>(null);
  const [loadingDist, setLoadingDist] = useState(false);
  const [copiedDiagnostics, setCopiedDiagnostics] = useState(false);

  const resolvedVersion =
    version ||
    currentVersion ||
    (typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__.replace('samvad-', '') : 'v1.0.0');
  const mode = (typeof import.meta !== 'undefined' && (import.meta as any).env?.MODE) || 'production';
  const resolvedChannel =
    channel ||
    (mode === 'staging'
      ? 'Staging (OTA Stream)'
      : mode === 'development'
        ? 'Development (Local)'
        : 'Production (Live)');

  const inspectDistState = useCallback(async () => {
    setLoadingDist(true);
    try {
      const vMeta = await fetchVersionJson();
      if (vMeta) setRemoteMeta(vMeta);

      if (typeof window !== 'undefined') {
        const capBundle = (window as any).Capacitor?.Plugins?.WebBundle;
        if (capBundle?.getStatus) {
          const st = await capBundle.getStatus().catch(() => null);
          if (st) setNativeStatus(st);
        } else if (typeof (window as any).__TAURI_INTERNALS__?.invoke === 'function') {
          const st = await (window as any).__TAURI_INTERNALS__.invoke('web_bundle_status').catch(() => null);
          if (st) setNativeStatus(st);
        }

        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration().catch(() => null);
          if (reg) {
            setSwState({
              active: reg.active?.scriptURL?.split('/').pop() || undefined,
              waiting: reg.waiting?.scriptURL?.split('/').pop() || undefined,
              installing: reg.installing?.scriptURL?.split('/').pop() || undefined,
            });
          }
        }

        if ('caches' in window) {
          const keys = await caches.keys();
          const buckets: CacheBucketInfo[] = [];
          for (const key of keys) {
            if (!key.startsWith('samvad-')) continue;
            const c = await caches.open(key);
            const reqs = await c.keys();
            buckets.push({
              name: key,
              urls: reqs.map((r) => {
                try {
                  return new URL(r.url).pathname;
                } catch {
                  return r.url;
                }
              }).sort(),
            });
          }
          setCacheBuckets(buckets);
        }
      }
    } finally {
      setLoadingDist(false);
    }
  }, [fetchVersionJson]);

  useEffect(() => {
    void inspectDistState();
  }, [inspectDistState, updateAvailable]);

  const handleRefreshAll = async () => {
    onCheckUpdates();
    await checkForUpdates(false, true);
    await inspectDistState();
  };

  const handleCopyDiagnostics = async () => {
    const lines = [
      `Running Version: ${resolvedVersion}`,
      `Channel: ${resolvedChannel}`,
      `Origin: ${typeof window !== 'undefined' ? window.location.origin : 'unknown'}`,
      `Remote Dist: ${remoteMeta?.bundle_filename || 'N/A'}`,
      `Remote Version: ${remoteMeta?.web_version || 'N/A'}`,
      `Native Bundle SHA: ${nativeStatus?.activeSha || 'none'}`,
      `SW Active: ${swState.active || 'none'}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedDiagnostics(true);
      setTimeout(() => setCopiedDiagnostics(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.82rem',
          fontWeight: 700,
          color: '#1E293B',
          marginBottom: 8,
          textTransform: 'uppercase',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          <Sparkles size={16} color="#008069" />
          <span>Samvad Version &amp; Dist Explorer</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <button
            type="button"
            onClick={() => void handleCopyDiagnostics()}
            style={{
              border: '1px solid #CBD5E1',
              background: copiedDiagnostics ? '#ECFDF5' : '#FFFFFF',
              borderRadius: 6,
              padding: '2px 8px',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: copiedDiagnostics ? '#047857' : '#334155',
              cursor: 'pointer',
            }}
          >
            {copiedDiagnostics ? 'Copied!' : 'Copy Diagnostics'}
          </button>
          <button
            type="button"
            onClick={() => void inspectDistState()}
            disabled={loadingDist}
            style={{
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              borderRadius: 6,
              padding: '2px 8px',
              fontSize: '0.72rem',
              fontWeight: 600,
              color: '#334155',
              cursor: 'pointer',
            }}
          >
            {loadingDist ? 'Refreshing...' : 'Inspect Cache'}
          </button>
        </div>
      </div>

      {/* Active & Remote Dist Summary */}
      <div
        style={{
          backgroundColor: '#F8FAFC',
          padding: 10,
          borderRadius: 8,
          border: '1px solid #E2E8F0',
          marginBottom: 10,
          display: 'flex',
          flexDirection: 'column',
          gap: 5,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Running Version:</span>
          <span
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              color: '#008069',
              backgroundColor: '#E8F5E9',
              padding: '1px 8px',
              borderRadius: 6,
            }}
          >
            {resolvedVersion}
          </span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Channel:</span>
          <span style={{ fontSize: '0.76rem', fontWeight: 600, color: '#1E293B' }}>{resolvedChannel}</span>
        </div>
        {remoteMeta?.bundle_filename && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Remote Dist:</span>
            <span style={{ fontSize: '0.74rem', fontWeight: 600, color: '#0F172A', fontFamily: 'monospace' }}>
              {remoteMeta.bundle_filename} ({((remoteMeta.bundle_size || 0) / (1024 * 1024)).toFixed(2)} MB)
            </span>
          </div>
        )}
        {remoteMeta?.built_at && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.76rem', color: '#64748B' }}>Remote Built:</span>
            <span style={{ fontSize: '0.74rem', color: '#475569' }}>
              {new Date(remoteMeta.built_at).toLocaleString()}
            </span>
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span style={{ fontSize: '0.76rem', color: '#64748B' }}>SW Status:</span>
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: swState.waiting ? '#D97706' : '#2563EB' }}>
            {swState.waiting
              ? 'New bundle downloaded (Waiting to reload)'
              : swState.installing
              ? 'Downloading new bundle...'
              : swState.active
              ? 'Active (Cache First)'
              : nativeStatus?.isCustomBundle
              ? `Native Bundle (${nativeStatus.activeSha?.slice(0, 12)})`
              : 'Bundled Local'}
          </span>
        </div>
      </div>

      {/* Live Download Progress */}
      {downloadProgress && (
        <div
          style={{
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            borderRadius: 8,
            padding: '8px 10px',
            marginBottom: 10,
            fontSize: '0.76rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
            <span>
              {downloadProgress.stage === 'extracting'
                ? 'Preparing bundle...'
                : downloadProgress.stage === 'verifying'
                ? 'Verifying SHA-256...'
                : 'Downloading dist...'}
            </span>
            <span>{downloadProgress.percent}%</span>
          </div>
          <div style={{ width: '100%', height: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
            <div style={{ width: `${Math.max(5, downloadProgress.percent)}%`, height: '100%', backgroundColor: '#25D366' }} />
          </div>
        </div>
      )}

      {/* Downloaded Cache Buckets Explorer */}
      {cacheBuckets.length > 0 && (
        <div
          style={{
            border: '1px solid #E2E8F0',
            borderRadius: 8,
            backgroundColor: '#FFFFFF',
            marginBottom: 10,
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              padding: '6px 10px',
              backgroundColor: '#F1F5F9',
              fontSize: '0.74rem',
              fontWeight: 700,
              color: '#334155',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <PackageCheck size={14} color="#008069" />
            <span>Cached Dist Bundles ({cacheBuckets.length})</span>
          </div>
          {cacheBuckets.map((b) => {
            const isOpen = expandedBucket === b.name;
            const handleCopyDiagnostics = async () => {
    const lines = [
      `Running Version: ${resolvedVersion}`,
      `Channel: ${resolvedChannel}`,
      `Origin: ${typeof window !== 'undefined' ? window.location.origin : 'unknown'}`,
      `Remote Dist: ${remoteMeta?.bundle_filename || 'N/A'}`,
      `Remote Version: ${remoteMeta?.web_version || 'N/A'}`,
      `Native Bundle SHA: ${nativeStatus?.activeSha || 'none'}`,
      `SW Active: ${swState.active || 'none'}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedDiagnostics(true);
      setTimeout(() => setCopiedDiagnostics(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
              <div key={b.name} style={{ borderTop: '1px solid #E2E8F0' }}>
                <button
                  type="button"
                  onClick={() => setExpandedBucket(isOpen ? null : b.name)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 10px',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                    color: '#0F172A',
                    fontFamily: 'monospace',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    {isOpen ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    {b.name}
                  </span>
                  <span style={{ color: '#64748B', fontFamily: 'sans-serif' }}>{b.urls.length} files</span>
                </button>
                {isOpen && (
                  <div
                    style={{
                      maxHeight: 150,
                      overflowY: 'auto',
                      backgroundColor: '#F8FAFC',
                      padding: '6px 10px',
                      borderTop: '1px solid #E2E8F0',
                      fontSize: '0.71rem',
                      fontFamily: 'monospace',
                      color: '#334155',
                    }}
                  >
                    {b.urls.map((u) => (
                      <div key={u} style={{ padding: '1px 0', wordBreak: 'break-all' }}>
                        {u}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        {(updateAvailable || swState.waiting) && (
          <button
            type="button"
            onClick={applyUpdate}
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              backgroundColor: '#0F172A',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 8,
              padding: '8px 12px',
              fontSize: '0.82rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <ArrowUpCircle size={14} />
            <span>Update Now {newVersion ? `(${newVersion})` : ''}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => void handleRefreshAll()}
          disabled={isCheckingUpdate}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            backgroundColor: '#008069',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 8,
            padding: '8px 12px',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: isCheckingUpdate ? 'not-allowed' : 'pointer',
            opacity: isCheckingUpdate ? 0.7 : 1,
          }}
        >
          <RefreshCw size={14} className={isCheckingUpdate ? 'animate-spin' : ''} />
          <span>{isCheckingUpdate ? 'Checking...' : 'Check Updates'}</span>
        </button>
      </div>
    </div>
  );
};
