import React, { useEffect, useState } from 'react';
import { RefreshCw, ArrowUpCircle, X } from 'lucide-react';
import { MobileBottomBanner } from './Mobile/MobileBottomBanner';
import { GeeksmanOSLoader } from './GeeksmanOSLoader';
import { useWebAppUpdater } from '../hooks/useWebAppUpdater';

export interface WebAppUpdateBannerProps {
  appName?: string;
  appPrefix?: string;
  otaBaseUrl?: string;
  accentColor?: string;
  suppressAutoOnNative?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * Shared Web & OTA UpdateBanner in @geeksman/core-ui:
 * - While updating/reloading: displays GeeksmanOSLoader (dots loader) mentioning "Updating..."
 * - Desktop: sticky top notification bar.
 * - Mobile: smooth bottom drawer (MobileBottomBanner).
 */
export const WebAppUpdateBanner: React.FC<WebAppUpdateBannerProps> = ({
  appName = 'Geeksman OS',
  appPrefix = '',
  otaBaseUrl = '',
  accentColor = '#1D4ED8',
  suppressAutoOnNative = false,
  className,
  style,
}) => {
  const { updateAvailable, newVersion, downloadProgress, applyUpdate, dismissUpdate } = useWebAppUpdater({
    appPrefix,
    otaBaseUrl,
    suppressAutoOnNative,
  });

  const [isUpdating, setIsUpdating] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const handleApplyUpdate = () => {
    setIsUpdating(true);
    applyUpdate();
  };

  if (isUpdating) {
    return (
      <div style={{ position: 'fixed', inset: 0, zIndex: 99999 }}>
        <GeeksmanOSLoader
          fullscreen
          appName={appName}
          statusMessage="Updating..."
          statusList={['Updating...', 'Applying the latest updates...']}
        />
      </div>
    );
  }

  if (!updateAvailable && downloadProgress) {
    const mbDone = (downloadProgress.downloadedBytes / (1024 * 1024)).toFixed(1);
    const mbTotal = downloadProgress.totalBytes > 0 ? (downloadProgress.totalBytes / (1024 * 1024)).toFixed(1) : null;
    const label =
      downloadProgress.stage === 'extracting'
        ? 'Preparing update...'
        : downloadProgress.stage === 'verifying'
        ? 'Verifying update...'
        : `Downloading update ${downloadProgress.percent}%${mbTotal ? ` (${mbDone}/${mbTotal} MB)` : ''}`;
    return (
      <div
        className={className}
        style={{
          position: 'fixed',
          bottom: isMobile ? 76 : 16,
          right: 16,
          zIndex: 9998,
          backgroundColor: '#0F172A',
          color: '#FFFFFF',
          padding: '8px 14px',
          borderRadius: 12,
          fontSize: '0.78rem',
          fontWeight: 600,
          boxShadow: '0 6px 20px rgba(0,0,0,0.2)',
          minWidth: 210,
          ...style,
        }}
      >
        <div style={{ marginBottom: 6 }}>{label}</div>
        <div style={{ width: '100%', height: 4, borderRadius: 999, backgroundColor: 'rgba(255,255,255,0.2)', overflow: 'hidden' }}>
          <div
            style={{
              width: `${Math.max(5, downloadProgress.percent)}%`,
              height: '100%',
              backgroundColor: accentColor,
              transition: 'width 150ms ease',
            }}
          />
        </div>
      </div>
    );
  }

  if (!updateAvailable) return null;

  if (isMobile) {
    return (
      <MobileBottomBanner isOpen={true} onClose={dismissUpdate} title="App Update Available">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, padding: '4px 0 12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 40,
                height: 40,
                borderRadius: 10,
                backgroundColor: '#EFF6FF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowUpCircle size={22} color={accentColor} />
            </div>
            <div>
              <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0F172A' }}>
                New version ready {newVersion ? `(${newVersion})` : ''}
              </div>
              <div style={{ fontSize: '0.78rem', color: '#475569' }}>
                Update now to get the latest fixes and improvements.
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={dismissUpdate}
              style={{
                flex: 1,
                padding: '10px 12px',
                borderRadius: 10,
                border: '1px solid #CBD5E1',
                backgroundColor: '#FFFFFF',
                color: '#475569',
                fontSize: '0.84rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Later
            </button>
            <button
              type="button"
              onClick={handleApplyUpdate}
              style={{
                flex: 2,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
                padding: '10px 12px',
                borderRadius: 10,
                border: 'none',
                backgroundColor: accentColor,
                color: '#FFFFFF',
                fontSize: '0.84rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              <RefreshCw size={14} />
              <span>Update Now</span>
            </button>
          </div>
        </div>
      </MobileBottomBanner>
    );
  }

  return (
    <div
      role="alert"
      data-testid="web-app-update-banner"
      className={className}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '8px',
        padding: '6px 12px',
        backgroundColor: accentColor,
        color: '#FFFFFF',
        fontSize: '0.8rem',
        fontWeight: 600,
        zIndex: 9998,
        width: '100%',
        boxSizing: 'border-box',
        boxShadow: '0 2px 8px rgba(15, 23, 42, 0.2)',
        ...style,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', overflow: 'hidden' }}>
        <ArrowUpCircle size={15} style={{ flexShrink: 0, color: '#E2E8F0' }} />
        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          New version available {newVersion ? `(${newVersion})` : ''}
        </span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
        <button
          onClick={handleApplyUpdate}
          type="button"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            padding: '4px 10px',
            fontSize: '0.74rem',
            fontWeight: 700,
            color: '#0F172A',
            backgroundColor: '#EFF6FF',
            border: 'none',
            borderRadius: '14px',
            cursor: 'pointer',
            flexShrink: 0,
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          }}
        >
          <RefreshCw size={11} />
          <span>Update Now</span>
        </button>
        <button
          onClick={dismissUpdate}
          type="button"
          aria-label="Dismiss update"
          title="Dismiss update"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'none',
            border: 'none',
            color: 'rgba(255,255,255,0.75)',
            cursor: 'pointer',
            padding: '2px',
            borderRadius: '4px',
          }}
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
};
