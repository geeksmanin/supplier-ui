import React, { useEffect, useState } from 'react';
import { RefreshCw, ArrowUpCircle, Download, Sparkles, X } from 'lucide-react';
import { MobileBottomBanner } from '../components/Mobile/MobileBottomBanner';
import { useWebAppUpdater, UseWebAppUpdaterOptions } from '../hooks/useWebAppUpdater';

export interface WebBundleUpdateBannerProps extends UseWebAppUpdaterOptions {
  className?: string;
  style?: React.CSSProperties;
}

const cardSurfaceStyle: React.CSSProperties = {
  background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.96) 100%)',
  backdropFilter: 'blur(14px)',
  WebkitBackdropFilter: 'blur(14px)',
  color: 'var(--text-inverse, #f8fafc)',
  borderRadius: 14,
  border: '1px solid rgba(255, 255, 255, 0.14)',
  boxShadow: '0 14px 36px rgba(2, 6, 23, 0.42), 0 2px 8px rgba(0, 0, 0, 0.2)',
};

const dismissButtonStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  borderRadius: 999,
  background: 'rgba(255, 255, 255, 0.08)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  color: 'rgba(226, 232, 240, 0.8)',
  cursor: 'pointer',
  padding: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

/**
 * Shared OTA WebBundle, Service Worker, and Microsoft Store native update banner.
 * Displays live download/verification/extraction progress for offline dist bundles,
 * prompts to reload when a new bundle is staged, and prompts to update via Microsoft
 * Store when a newer native desktop MSIX release is published.
 */
export const WebBundleUpdateBanner: React.FC<WebBundleUpdateBannerProps> = ({
  className,
  style,
  ...updaterOptions
}) => {
  const {
    updateAvailable,
    newVersion,
    downloadProgress,
    applyUpdate,
    dismissUpdate,
    storeUpdateAvailable,
    storeNewVersion,
    playStoreUpdateReady,
    completePlayStoreUpdate,
    dismissPlayStoreUpdate,
    openStoreUpdate,
    dismissStoreUpdate,
  } = useWebAppUpdater(updaterOptions);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (!updateAvailable && downloadProgress) {
    const mbDone = (downloadProgress.downloadedBytes / (1024 * 1024)).toFixed(1);
    const mbTotal =
      downloadProgress.totalBytes > 0 ? (downloadProgress.totalBytes / (1024 * 1024)).toFixed(1) : null;
    const label =
      downloadProgress.stage === 'extracting'
        ? 'Preparing offline bundle...'
        : downloadProgress.stage === 'verifying'
        ? 'Verifying offline bundle...'
        : `Downloading offline update ${downloadProgress.percent}%${mbTotal ? ` (${mbDone}/${mbTotal} MB)` : ''}`;

    return (
      <div
        className={className}
        style={{
          ...cardSurfaceStyle,
          position: 'fixed',
          bottom: isMobile ? 76 : 16,
          right: 16,
          zIndex: 9998,
          padding: '12px 14px',
          fontSize: '0.78rem',
          fontWeight: 600,
          minWidth: 240,
          ...style,
        }}
      >
        <div style={{ marginBottom: 8 }}>{label}</div>
        <div
          style={{
            width: '100%',
            height: 5,
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.16)',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${Math.max(5, downloadProgress.percent)}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #10b981, #34d399)',
              transition: 'width 150ms ease',
            }}
          />
        </div>
      </div>
    );
  }

  if (playStoreUpdateReady) {
    return (
      <MobileBottomBanner
        isOpen={true}
        onClose={dismissPlayStoreUpdate}
        title="App Update Downloaded"
        subtitle="A new Google Play update is ready to install"
      >
        <div style={{ padding: '0.5rem 0 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={completePlayStoreUpdate}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
              color: 'var(--text-inverse, #ffffff)',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={16} />
            Restart to Install Update
          </button>
        </div>
      </MobileBottomBanner>
    );
  }

  if (updateAvailable && isMobile) {
    return (
      <MobileBottomBanner
        isOpen={true}
        onClose={dismissUpdate}
        title="App Update Ready"
        subtitle={`Version ${newVersion} downloaded for offline use`}
      >
        <div style={{ padding: '0.5rem 0 1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <button
            type="button"
            onClick={applyUpdate}
            style={{
              width: '100%',
              padding: '0.75rem 1rem',
              borderRadius: '10px',
              border: 'none',
              background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
              color: 'var(--text-inverse, #ffffff)',
              fontWeight: 600,
              fontSize: '0.9rem',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.5rem',
              cursor: 'pointer',
            }}
          >
            <RefreshCw size={16} />
            Restart &amp; Apply Update
          </button>
        </div>
      </MobileBottomBanner>
    );
  }

  if (updateAvailable) {
    return (
      <div
        className={className}
        style={{
          ...cardSurfaceStyle,
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 9998,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.82rem',
          ...style,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'rgba(59, 130, 246, 0.2)',
            border: '1px solid rgba(59, 130, 246, 0.38)',
            color: '#60a5fa',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <ArrowUpCircle size={18} />
        </div>
        <div>
          <div style={{ fontWeight: 650, color: '#f8fafc' }}>Update Ready ({newVersion})</div>
          <div style={{ fontSize: '0.74rem', color: 'rgba(226, 232, 240, 0.78)' }}>Offline bundle staged</div>
        </div>
        <button
          type="button"
          onClick={applyUpdate}
          style={{
            padding: '7px 13px',
            borderRadius: 9,
            border: 'none',
            background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.78rem',
            cursor: 'pointer',
            boxShadow: '0 4px 12px rgba(37, 99, 235, 0.35)',
          }}
        >
          Reload
        </button>
        <button
          type="button"
          onClick={dismissUpdate}
          aria-label="Dismiss update"
          style={dismissButtonStyle}
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  if (storeUpdateAvailable) {
    return (
      <div
        className={className}
        data-testid="windows-store-update-banner"
        role="alert"
        style={{
          ...cardSurfaceStyle,
          position: 'fixed',
          bottom: 16,
          right: 16,
          zIndex: 9998,
          padding: '12px 14px',
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          fontSize: '0.82rem',
          ...style,
        }}
      >
        <div
          style={{
            width: 34,
            height: 34,
            borderRadius: 10,
            background: 'rgba(16, 185, 129, 0.2)',
            border: '1px solid rgba(16, 185, 129, 0.38)',
            color: '#34d399',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <Sparkles size={17} />
        </div>
        <div>
          <div style={{ fontWeight: 650, color: '#f8fafc' }}>
            Desktop App Update ({storeNewVersion})
          </div>
          <div style={{ fontSize: '0.74rem', color: 'rgba(226, 232, 240, 0.78)' }}>
            Available on Microsoft Store
          </div>
        </div>
        <button
          type="button"
          onClick={openStoreUpdate}
          style={{
            padding: '7px 13px',
            borderRadius: 9,
            border: 'none',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            color: '#ffffff',
            fontWeight: 600,
            fontSize: '0.78rem',
            cursor: 'pointer',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.32)',
          }}
        >
          <Download size={13} />
          <span>Update</span>
        </button>
        <button
          type="button"
          onClick={dismissStoreUpdate}
          aria-label="Dismiss Microsoft Store update"
          style={dismissButtonStyle}
        >
          <X size={14} />
        </button>
      </div>
    );
  }

  return null;
};
