import React, { useEffect, useState } from 'react';
import { RefreshCw, Sparkles, X } from 'lucide-react';
import { GooglePlayStyleUpdateSheet } from './GooglePlayStyleUpdateSheet';
import {
  checkPlayStoreUpdate,
  triggerPlayStoreUpdate,
  isPlayStoreInstall,
} from './appInstallSource';
import { isNativePlatform, isWailsDesktop } from './platform';

export interface NativeStoreUpdateBannerProps {
  appName?: string;
  bottomOffset?: number;
  playStoreUrl?: string;
  msStoreAppId?: string;
  msStoreUrl?: string;
  otaBaseUrl?: string;
  currentDesktopVersion?: string;
}

function isWindowsDesktopShell(): boolean {
  if (typeof window === 'undefined') return false;
  if ((window as any).__TAURI__ || (window as any).__TAURI_INTERNALS__ || isWailsDesktop()) {
    return typeof navigator !== 'undefined' && /windows/i.test(navigator.userAgent || '');
  }
  return false;
}

async function invokeTauriCommand<T = any>(cmd: string): Promise<T | null> {
  if (typeof window === 'undefined') return null;
  const invoke =
    (window as any).__TAURI__?.core?.invoke ||
    (window as any).__TAURI_INTERNALS__?.invoke;
  if (typeof invoke !== 'function') return null;
  try {
    return await invoke(cmd);
  } catch {
    return null;
  }
}

function compareSemver(a: string, b: string): number {
  const pa = a.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = b.replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

export const NativeStoreUpdateBanner: React.FC<NativeStoreUpdateBannerProps> = ({
  appName = 'App',
  bottomOffset = 72,
  playStoreUrl,
  msStoreAppId,
  msStoreUrl,
  otaBaseUrl,
  currentDesktopVersion,
}) => {
  const [storeKind, setStoreKind] = useState<'playstore' | 'msstore' | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    let active = true;
    const check = async () => {
      if (isNativePlatform()) {
        const fromPlayStore = await isPlayStoreInstall();
        const status = await checkPlayStoreUpdate();
        if (active && (status.updateAvailable || (fromPlayStore && status.immediateAllowed))) {
          setStoreKind('playstore');
          return;
        }
      }

      if (isWindowsDesktopShell()) {
        const nativeStoreStatus = await invokeTauriCommand<{ update_available?: boolean }>('check_ms_store_update');
        if (active && nativeStoreStatus?.update_available) {
          setStoreKind('msstore');
          return;
        }

        if ((msStoreAppId || msStoreUrl) && otaBaseUrl) {
          try {
            const base = otaBaseUrl.replace(/\/+$/, '');
            const res = await fetch(`${base}/downloads/version.json`, { cache: 'no-store' });
            if (res.ok) {
              const data = await res.json();
              const remoteVer = String(data?.desktopVersion || data?.msixVersion || data?.version || '').trim();
              const localVer =
                currentDesktopVersion ||
                (typeof localStorage !== 'undefined' ? localStorage.getItem('app_version') || '' : '') ||
                '1.0.0';
              if (active && remoteVer && compareSemver(remoteVer, localVer) > 0) {
                setStoreKind('msstore');
              }
            }
          } catch {
            // Ignore network errors during background store version check
          }
        }
      }
    };
    void check();
    return () => {
      active = false;
    };
  }, [msStoreAppId, msStoreUrl, otaBaseUrl, currentDesktopVersion]);

  if (!storeKind || dismissed) return null;

  const handleUpdate = async () => {
    setUpdating(true);
    try {
      if (storeKind === 'playstore') {
        const result = await triggerPlayStoreUpdate();
        if (result === 'unavailable' && playStoreUrl && typeof window !== 'undefined') {
          window.open(playStoreUrl, '_blank', 'noopener,noreferrer');
        }
      } else if (storeKind === 'msstore') {
        const installedNatively = await invokeTauriCommand<boolean>('install_ms_store_update');
        if (installedNatively) return;

        const target =
          msStoreUrl ||
          (msStoreAppId ? `ms-windows-store://pdp/?ProductId=${encodeURIComponent(msStoreAppId)}` : '');
        if (target && typeof window !== 'undefined') {
          window.open(target, '_blank', 'noopener,noreferrer');
        }
      }
    } finally {
      setUpdating(false);
    }
  };

  if (storeKind === 'playstore') {
    return (
      <GooglePlayStyleUpdateSheet
        isOpen={true}
        source="playstore"
        appName={appName}
        primaryLabel={updating ? 'Updating…' : 'Update'}
        secondaryLabel="Later"
        updating={updating}
        onPrimaryAction={() => {
          void handleUpdate();
        }}
        onDismiss={() => setDismissed(true)}
        testId="native-store-update-banner"
      />
    );
  }

  return (
    <div
      id="native-store-update-banner"
      data-testid="native-store-update-banner"
      role="alert"
      style={{
        position: 'fixed',
        left: '50%',
        transform: 'translateX(-50%)',
        bottom: `${bottomOffset}px`,
        width: 'calc(100% - 28px)',
        maxWidth: '440px',
        background: 'linear-gradient(135deg, rgba(15, 23, 42, 0.96) 0%, rgba(30, 41, 59, 0.96) 100%)',
        backdropFilter: 'blur(14px)',
        WebkitBackdropFilter: 'blur(14px)',
        color: '#f8fafc',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        boxShadow: '0 16px 40px rgba(2, 6, 23, 0.42), 0 2px 8px rgba(0, 0, 0, 0.2)',
        zIndex: 99999,
      }}
    >
      <div
        style={{
          width: '38px',
          height: '38px',
          borderRadius: '11px',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.24), rgba(5, 150, 105, 0.14))',
          border: '1px solid rgba(16, 185, 129, 0.38)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#34d399',
          flexShrink: 0,
        }}
      >
        <Sparkles size={18} />
      </div>

      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ fontSize: '13.5px', fontWeight: 650, letterSpacing: '-0.01em', color: '#f8fafc', lineHeight: 1.25 }}>
          {appName} Update Ready
        </div>
        <div style={{ fontSize: '12px', color: 'rgba(226, 232, 240, 0.78)', marginTop: '2px', lineHeight: 1.35 }}>
          {storeKind === 'msstore'
            ? 'New version available on Microsoft Store'
            : 'New improvements & fixes on Google Play'}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexShrink: 0 }}>
        <button
          type="button"
          disabled={updating}
          onClick={() => void handleUpdate()}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            backgroundColor: '#10b981',
            color: '#062c22',
            border: 'none',
            borderRadius: '10px',
            padding: '7px 12px',
            fontSize: '12.5px',
            fontWeight: 700,
            cursor: updating ? 'wait' : 'pointer',
          }}
        >
          <RefreshCw size={13} />
          <span>{updating ? 'Opening...' : 'Update'}</span>
        </button>
        <button
          type="button"
          aria-label="Dismiss update banner"
          onClick={() => setDismissed(true)}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'rgba(226, 232, 240, 0.7)',
            cursor: 'pointer',
            padding: '4px',
            display: 'flex',
          }}
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
