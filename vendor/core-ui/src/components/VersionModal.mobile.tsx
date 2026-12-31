import React from 'react';
import { BackendVersionData } from '../hooks/useAppVersion';
import { getWorkspaceFromUrl } from '../api/client';
import { InfoIcon } from '../icons';
import type { VersionModalProps } from './VersionModal';

export const VersionModalMobile: React.FC<VersionModalProps> = ({
  onClose,
  uiVersion: propUiVersion,
  cacheId: propCacheId,
  backendVersion: propBackendVersion,
  onCheckUpdates: propOnCheckUpdates,
  onCopyInfo: propOnCopyInfo,
  updateReady: propUpdateReady = false,
  versionInfo,
}) => {
  const uiVersion = versionInfo?.uiVersion || propUiVersion || 'v1.0.0';
  const cacheId = versionInfo?.cacheId || propCacheId || 'local';
  const backendVersion: BackendVersionData | null | undefined = versionInfo
    ? versionInfo.backendVersion
    : propBackendVersion;
  const onCheckUpdates = versionInfo?.checkForUpdates || propOnCheckUpdates || (() => {});
  const onCopyInfo = versionInfo?.copySystemInfo || propOnCopyInfo || (() => {});
  const updateReady = versionInfo ? versionInfo.updateReady : propUpdateReady;

  const tenant = getWorkspaceFromUrl() || 'default';
  const isDesktopShell = typeof window !== 'undefined' && !!(window as any).wails;

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        zIndex: 99999,
        fontFamily: '"Outfit", "Inter", system-ui, -apple-system, sans-serif',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          backgroundColor: '#ffffff',
          borderTopLeftRadius: '20px',
          borderTopRightRadius: '20px',
          border: '1px solid #e2e8f0',
          boxShadow: '0 -12px 32px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div
          style={{
            padding: '1rem 1.15rem',
            borderBottom: '1px solid #e2e8f0',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
              }}
            >
              <InfoIcon size={18} strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#0f172a' }}>
                System & Version Info
              </div>
              <div style={{ fontSize: '0.72rem', color: '#64748b' }}>
                Active Build & Environment Status
              </div>
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: '#64748b',
            }}
            title="Close"
          >
            ✕
          </button>
        </div>

        <div style={{ padding: '1rem 1.15rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.8rem 0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: '#2563eb' }}>
                🎨 Frontend UI
              </span>
              <span
                style={{
                  fontSize: '0.68rem',
                  fontWeight: 800,
                  backgroundColor: updateReady ? '#fee2e2' : '#dcfce7',
                  color: updateReady ? '#b91c1c' : '#15803d',
                  padding: '2px 8px',
                  borderRadius: '9999px',
                }}
              >
                {updateReady ? '⚡ Update Available' : '● Live'}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Version:</span>
              <span style={{ fontSize: '0.88rem', fontWeight: 800, color: '#0f172a' }}>{uiVersion}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Cache ID:</span>
              <span style={{ fontSize: '0.72rem', fontFamily: 'monospace', color: '#334155', backgroundColor: '#e2e8f0', padding: '2px 6px', borderRadius: '4px' }}>
                {cacheId}
              </span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
              <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Shell:</span>
              <span style={{ fontSize: '0.76rem', color: '#475569', fontWeight: 600 }}>
                {isDesktopShell ? '🖥️ Desktop App' : '🌐 Web PWA'}
              </span>
            </div>
          </div>

          <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '0.8rem 0.9rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.35rem' }}>
              <span style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', color: '#0891b2' }}>
                ⚙️ Backend API
              </span>
              <span style={{ fontSize: '0.7rem', color: '#64748b' }}>
                Tenant: <b style={{ color: '#0f172a' }}>{tenant.toUpperCase()}</b>
              </span>
            </div>
            {backendVersion ? (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Commit:</span>
                  <span style={{ fontSize: '0.74rem', fontFamily: 'monospace', color: '#2563eb', fontWeight: 700 }}>
                    {backendVersion.commit_hash ? backendVersion.commit_hash.slice(0, 10) : 'N/A'}
                  </span>
                </div>
                {backendVersion.deployed_at && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.2rem 0' }}>
                    <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Deployed:</span>
                    <span style={{ fontSize: '0.75rem', color: '#334155' }}>
                      {new Date(backendVersion.deployed_at).toLocaleString()}
                    </span>
                  </div>
                )}
              </>
            ) : (
              <div style={{ fontSize: '0.76rem', color: '#94a3b8', padding: '0.35rem 0' }}>
                Connecting to backend version API...
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            padding: '0.85rem 1.15rem',
            borderTop: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
          }}
        >
          <button
            onClick={onCheckUpdates}
            style={{
              background: '#2563eb',
              border: 'none',
              borderRadius: '10px',
              padding: '0.6rem 1rem',
              fontSize: '0.85rem',
              fontWeight: 800,
              color: '#ffffff',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            {updateReady ? '⚡ Install Update & Reload' : '🔄 Check for Updates'}
          </button>
          <button
            onClick={onCopyInfo}
            style={{
              background: '#f1f5f9',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              padding: '0.55rem 0.85rem',
              fontSize: '0.8rem',
              fontWeight: 700,
              color: '#334155',
              cursor: 'pointer',
              width: '100%',
            }}
          >
            📋 Copy Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};
