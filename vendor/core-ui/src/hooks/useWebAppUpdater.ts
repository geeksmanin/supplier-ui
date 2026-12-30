import { useState, useEffect, useCallback, useRef } from 'react';
import { isNativePlatform } from '../native/platform';
import {
  startFlexiblePlayStoreUpdate,
  completePlayStoreFlexibleUpdate,
  onFlexiblePlayStoreUpdateStateChange,
} from '../native/appInstallSource';

declare const __APP_VERSION__: string | undefined;

export interface UseWebAppUpdaterOptions {
  /** Prefix stripped from __APP_VERSION__ / SW CACHE_NAME (e.g. 'samvad-') */
  appPrefix?: string;
  /** Remote base URL used when running from local origins (localhost / tauri: / capacitor:) */
  otaBaseUrl?: string;
  /** Path to version manifest JSON (default '/downloads/version.json') */
  versionPath?: string;
  /** Path to Service Worker script (default '/sw.js') */
  swPath?: string;
  /** Optional explicit current version override */
  currentVersion?: string;
  /** Suppress automatic checks on native platforms (default true) */
  suppressAutoOnNative?: boolean;
  /** Periodic auto-check interval in ms (default 5 minutes) */
  checkIntervalMs?: number;
}

export interface BundleDownloadProgress {
  stage: 'downloading' | 'verifying' | 'extracting' | 'ready';
  downloadedBytes: number;
  totalBytes: number;
  percent: number;
}

export interface WebAppUpdaterState {
  updateAvailable: boolean;
  newVersion: string;
  currentVersion: string;
  isChecking: boolean;
  bundleReady: boolean;
  downloadProgress: BundleDownloadProgress | null;
  storeUpdateAvailable: boolean;
  storeNewVersion: string | null;
  storeDeepLink: string | null;
  playStoreUpdateReady: boolean;
  completePlayStoreUpdate: () => void;
  dismissPlayStoreUpdate: () => void;
  openStoreUpdate: () => void;
  dismissStoreUpdate: () => void;
  checkForUpdates: (silent?: boolean, forceManual?: boolean) => Promise<boolean>;
  applyUpdate: () => void;
  dismissUpdate: () => void;
  fetchVersionJson: () => Promise<any>;
  fetchServiceWorkerText: () => Promise<string | null>;
}

function compareSemver(a: string, b: string): number {
  const pa = String(a).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const pb = String(b).replace(/^v/i, '').split('.').map((n) => parseInt(n, 10) || 0);
  const len = Math.max(pa.length, pb.length);
  for (let i = 0; i < len; i++) {
    const da = pa[i] || 0;
    const db = pb[i] || 0;
    if (da > db) return 1;
    if (da < db) return -1;
  }
  return 0;
}

const DISMISSED_KEY = 'app_ota_update_dismissed';
const RELOADED_AT_KEY = 'app_ota_update_reloaded_at';

interface NativeWebBundlePlugin {
  getStatus(): Promise<{ activeSha?: string; activePath?: string; isCustomBundle?: boolean }>;
  markBundleBooted(): Promise<void>;
  downloadAndStageBundle(opts: { url: string; sha256: string }): Promise<{ sha256: string; path: string }>;
  applyAndReload(): Promise<void>;
  addListener?(
    eventName: string,
    listenerFunc: (data: BundleDownloadProgress) => void
  ): Promise<{ remove: () => Promise<void> | void }> | { remove: () => Promise<void> | void };
}

function getCapacitorWebBundle(): NativeWebBundlePlugin | null {
  if (typeof window === 'undefined') return null;
  const cap = (window as any).Capacitor;
  return cap?.Plugins?.WebBundle || null;
}

function getTauriInvoke(): (<T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>) | null {
  if (typeof window === 'undefined') return null;
  const inv = (window as any).__TAURI_INTERNALS__?.invoke;
  return typeof inv === 'function' ? inv : null;
}

function isWailsRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window as any;
  return Boolean(w.__WAILS__ || w.wails || w.runtime);
}

/**
 * Shared OTA updater hook for web & hybrid apps in @geeksman/core-ui.
 * Checks both Service Worker cache version and remote version.json (`bundle_sha256` / `web_version`),
 * waits until the Service Worker has atomically precached the new bundle, and reloads cleanly on apply.
 */
export function useWebAppUpdater(options: UseWebAppUpdaterOptions = {}): WebAppUpdaterState {
  const {
    appPrefix = 'samvad-',
    otaBaseUrl = '',
    versionPath = '/downloads/version.json',
    swPath = '/sw.js',
    suppressAutoOnNative = false,
    checkIntervalMs = 5 * 60 * 1000,
  } = options;

  const metaBundleVersion =
    typeof document !== 'undefined'
      ? document.querySelector('meta[name="app-bundle-version"]')?.getAttribute('content')?.trim() || ''
      : '';
  const hasExplicitVersion = Boolean(
    options.currentVersion || metaBundleVersion || typeof __APP_VERSION__ !== 'undefined'
  );
  const fallbackVersion =
    metaBundleVersion ||
    (typeof __APP_VERSION__ !== 'undefined'
      ? __APP_VERSION__.replace(appPrefix, '')
      : 'v1.0.0');
  const currentVersion = options.currentVersion || fallbackVersion;

  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [newVersion, setNewVersion] = useState<string>('');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [bundleReady, setBundleReady] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<BundleDownloadProgress | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(false);
  const [storeUpdateAvailable, setStoreUpdateAvailable] = useState<boolean>(false);
  const [storeNewVersion, setStoreNewVersion] = useState<string | null>(null);
  const [storeDeepLink, setStoreDeepLink] = useState<string | null>(null);
  const [storeDismissed, setStoreDismissed] = useState<boolean>(false);
  const [playStoreUpdateReady, setPlayStoreUpdateReady] = useState<boolean>(false);
  const [playStoreDismissed, setPlayStoreDismissed] = useState<boolean>(false);
  const playStoreCheckedRef = useRef<boolean>(false);
  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);

  const resolveRemoteBase = useCallback((): string => {
    const cleanOta = otaBaseUrl.replace(/\/$/, '');
    if (!cleanOta || typeof window === 'undefined') return '';
    const host = window.location.hostname.toLowerCase();
    const isLocalOrigin =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.localhost') ||
      window.location.protocol === 'tauri:' ||
      window.location.protocol === 'capacitor:' ||
      window.location.protocol === 'appbundle:' ||
      Boolean(getTauriInvoke()) ||
      Boolean(getCapacitorWebBundle()) ||
      isWailsRuntime();
    return isLocalOrigin ? cleanOta : '';
  }, [otaBaseUrl]);

  const fetchVersionJson = useCallback(async () => {
    try {
      const base = resolveRemoteBase();
      const res = await fetch(`${base}${versionPath}?_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }, [resolveRemoteBase, versionPath]);

  const fetchServiceWorkerText = useCallback(async () => {
    try {
      const res = await fetch(`${swPath}?_t=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) return null;
      return await res.text();
    } catch {
      return null;
    }
  }, [swPath]);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
    try {
      sessionStorage.setItem(DISMISSED_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  }, []);

  const checkForUpdates = useCallback(
    async (silent = false, forceManual = false): Promise<boolean> => {
      if (typeof window === 'undefined') return false;
      if (!forceManual && suppressAutoOnNative && isNativePlatform()) return false;

      if (!forceManual) {
        try {
          if (sessionStorage.getItem(DISMISSED_KEY) === 'true') {
            return false;
          }
          const lastReloadStr = sessionStorage.getItem(RELOADED_AT_KEY);
          if (lastReloadStr) {
            const elapsed = Date.now() - parseInt(lastReloadStr, 10);
            if (elapsed < 60000) {
              return false;
            }
          }
        } catch {
          // ignore storage errors
        }
      }

      setIsChecking(true);

      try {
        // 1. Native Shell OTA Bundle Path (Capacitor WebBundle, Tauri web_bundle_*, or Wails /ota/*)
        const capBundle = getCapacitorWebBundle();
        const tauriInvoke = getTauriInvoke();
        const wailsMode = isWailsRuntime();
        if (capBundle || tauriInvoke || wailsMode) {
          const base = resolveRemoteBase();
          const vMeta = await fetchVersionJson();
          if (tauriInvoke && vMeta) {
            const installedDesktopVer = await tauriInvoke<string>('plugin:app|version').catch(() => null);
            const remoteDesktopVer = vMeta?.desktop_version ? String(vMeta.desktop_version) : '';
            const storeLink = String(vMeta?.ms_store_deep_link || vMeta?.ms_store_web_url || '');
            if (
              installedDesktopVer &&
              remoteDesktopVer &&
              compareSemver(remoteDesktopVer, installedDesktopVer) > 0 &&
              storeLink
            ) {
              setStoreUpdateAvailable(true);
              setStoreNewVersion(remoteDesktopVer);
              setStoreDeepLink(storeLink);
            }
          }
          const remoteSha = String(vMeta?.bundle_sha256 || '').trim().toLowerCase();
          const bundleUrlPath = String(vMeta?.bundle_url || '');
          if (remoteSha && bundleUrlPath) {
            const fullBundleUrl = bundleUrlPath.startsWith('http') ? bundleUrlPath : `${base}${bundleUrlPath}`;
            let activeSha = '';
            if (capBundle) {
              if (!playStoreCheckedRef.current || forceManual) {
                playStoreCheckedRef.current = true;
                startFlexiblePlayStoreUpdate()
                  .then((playRes) => {
                    if (playRes === 'downloaded') {
                      setPlayStoreUpdateReady(true);
                    }
                  })
                  .catch(() => {});
              }
              const st = await capBundle.getStatus();
              activeSha = String(st?.activeSha || '').trim().toLowerCase();
              if (activeSha !== remoteSha) {
                setDownloadProgress({ stage: 'downloading', downloadedBytes: 0, totalBytes: Number(vMeta?.bundle_size || 0), percent: 0 });
                try {
                  await capBundle.downloadAndStageBundle({ url: fullBundleUrl, sha256: remoteSha });
                  setBundleReady(true);
                  setUpdateAvailable(true);
                  setNewVersion(String(vMeta?.web_version || remoteSha.slice(0, 12)));
                  return true;
                } catch (dlErr) {
                  console.warn('[AppUpdater] Capacitor OTA download/stage failed:', dlErr);
                  throw dlErr;
                } finally {
                  setDownloadProgress(null);
                }
              }
            } else if (tauriInvoke) {
              const st = await tauriInvoke<{ activeSha?: string }>('web_bundle_status').catch(() => null);
              if (st) {
                activeSha = String(st.activeSha || '').trim().toLowerCase();
                if (activeSha !== remoteSha) {
                  setDownloadProgress({ stage: 'downloading', downloadedBytes: 0, totalBytes: Number(vMeta?.bundle_size || 0), percent: 0 });
                  try {
                    await tauriInvoke('web_bundle_download_and_stage', { url: fullBundleUrl, sha256: remoteSha });
                    setBundleReady(true);
                    setUpdateAvailable(true);
                    setNewVersion(String(vMeta?.web_version || remoteSha.slice(0, 12)));
                    return true;
                  } catch (dlErr) {
                    console.warn('[AppUpdater] Tauri OTA download/stage failed:', dlErr);
                    throw dlErr;
                  } finally {
                    setDownloadProgress(null);
                  }
                }
              }
            } else if (wailsMode) {
              const stRes = await fetch('/ota/status').catch(() => null);
              const st = stRes && stRes.ok ? await stRes.json().catch(() => null) : null;
              if (st) {
                activeSha = String(st.activeSha || '').trim().toLowerCase();
                if (activeSha !== remoteSha) {
                  setDownloadProgress({ stage: 'downloading', downloadedBytes: 0, totalBytes: Number(vMeta?.bundle_size || 0), percent: 0 });
                  try {
                    const stageRes = await fetch('/ota/stage', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        url: fullBundleUrl,
                        sha256: remoteSha,
                        version: String(vMeta?.web_version || remoteSha.slice(0, 12)),
                      }),
                    });
                    if (!stageRes.ok) {
                      throw new Error(`Wails OTA stage failed (${stageRes.status})`);
                    }
                    setBundleReady(true);
                    setUpdateAvailable(true);
                    setNewVersion(String(vMeta?.web_version || remoteSha.slice(0, 12)));
                    return true;
                  } catch (dlErr) {
                    console.warn('[AppUpdater] Wails OTA download/stage failed:', dlErr);
                    throw dlErr;
                  } finally {
                    setDownloadProgress(null);
                  }
                }
              }
            }
            const remoteWebVer = String(vMeta?.web_version || '').trim();
            const isStagedNotReloaded =
              activeSha === remoteSha &&
              Boolean(remoteWebVer) &&
              ((Boolean(metaBundleVersion) && metaBundleVersion !== remoteWebVer) ||
                compareSemver(remoteWebVer.split('-')[0], currentVersion.split('-')[0]) > 0);
            if (isStagedNotReloaded) {
              setBundleReady(true);
              setUpdateAvailable(true);
              setNewVersion(remoteWebVer);
              return true;
            }
          }
          setUpdateAvailable(false);
          return false;
        }

        let remoteVersion = '';
        const text = await fetchServiceWorkerText();
        if (text) {
          const match = text.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
          if (match && match[1]) {
            remoteVersion = match[1].replace(appPrefix, '');
          }
        }

        let swWaiting = false;
        let hasSwRegistration = false;
        if ('serviceWorker' in navigator) {
          try {
            const reg = await navigator.serviceWorker.getRegistration();
            if (reg) {
              hasSwRegistration = true;
              swRegistrationRef.current = reg;
              await reg.update();
              if (reg.waiting) {
                swWaiting = true;
                setBundleReady(true);
              }
            }
          } catch (e) {
            if (!silent) {
              console.warn('[AppUpdater] SW update check error:', e);
            }
          }
        }

        // Also check version.json for web_version / bundle_sha256 metadata
        if (!remoteVersion || forceManual) {
          const vMeta = await fetchVersionJson();
          if (vMeta?.web_version && !remoteVersion) {
            remoteVersion = String(vMeta.web_version);
          }
        }

        const isNewerRemoteVersion =
          Boolean(remoteVersion) &&
          hasExplicitVersion &&
          compareSemver(remoteVersion, currentVersion) > 0;
        // When a Service Worker controls the page, only prompt once the new SW has
        // finished downloading & precaching in the background (reg.waiting is present).
        // Otherwise, stale build-time __APP_VERSION__ vs stamped dist/sw.js causes an
        // infinite "Update Ready" banner even after reloading.
        const hasUpdate = hasSwRegistration ? swWaiting : (Boolean(metaBundleVersion) && isNewerRemoteVersion);
        if (hasUpdate) {
          setUpdateAvailable(true);
          setNewVersion(remoteVersion || 'new');
          return true;
        }

        setBundleReady(false);
        setNewVersion('');
        setUpdateAvailable(false);
        return false;
      } catch (err) {
        if (!silent) {
          console.warn('[AppUpdater] Check failed:', err);
        }
        return false;
      } finally {
        setIsChecking(false);
      }
    },
    [appPrefix, currentVersion, hasExplicitVersion, fetchServiceWorkerText, fetchVersionJson, suppressAutoOnNative]
  );

  const applyUpdate = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      sessionStorage.setItem(RELOADED_AT_KEY, String(Date.now()));
    } catch {
      // ignore storage errors
    }

    let reloaded = false;
    const doReload = () => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    };

    const capBundle = getCapacitorWebBundle();
    if (capBundle) {
      capBundle.applyAndReload().catch(() => doReload());
      return;
    }

    const tauriInvoke = getTauriInvoke();
    if (tauriInvoke) {
      tauriInvoke('web_bundle_apply_and_reload').catch(() => doReload());
      setTimeout(() => doReload(), 800);
      return;
    }

    if (isWailsRuntime()) {
      fetch('/ota/apply', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
        .catch(() => {})
        .finally(() => setTimeout(() => doReload(), 300));
      return;
    }

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener(
        'controllerchange',
        () => {
          doReload();
        },
        { once: true }
      );

      if (swRegistrationRef.current?.waiting) {
        swRegistrationRef.current.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    }

    setTimeout(() => {
      doReload();
    }, 1200);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Confirm successful boot for native shell rollback protection
    const capBundle = getCapacitorWebBundle();
    if (capBundle) {
      capBundle.markBundleBooted().catch(() => {});
    }
    const tauriInvoke = getTauriInvoke();
    if (tauriInvoke) {
      tauriInvoke('web_bundle_mark_booted').catch(() => {});
    }

    if (capBundle || tauriInvoke) {
      if (
        typeof navigator !== 'undefined' &&
        'serviceWorker' in navigator &&
        (tauriInvoke || window.location.hostname.toLowerCase().endsWith('.localhost'))
      ) {
        navigator.serviceWorker
          .getRegistrations()
          .then((regs) => Promise.all(regs.map((r) => r.unregister().catch(() => false))))
          .catch(() => {});
        if ('caches' in window) {
          window.caches
            .keys()
            .then((keys) => Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false))))
            .catch(() => {});
        }
      }

      let removeCapListener: (() => void) | null = null;
      let unlistenTauri: (() => void) | null = null;

      if (capBundle?.addListener) {
        Promise.resolve(
          capBundle.addListener('bundleDownloadProgress', (ev) => {
            if (ev?.stage === 'ready') {
              setDownloadProgress(null);
            } else if (ev) {
              setDownloadProgress(ev);
            }
          })
        )
          .then((handle) => {
            if (handle && typeof handle.remove === 'function') {
              removeCapListener = () => {
                Promise.resolve(handle.remove()).catch(() => {});
              };
            }
          })
          .catch(() => {});
      }

      const tauriEventListen = (window as any).__TAURI__?.event?.listen;
      if (typeof tauriEventListen === 'function') {
        tauriEventListen('web_bundle_progress', (event: { payload?: BundleDownloadProgress }) => {
          const ev = event?.payload;
          if (ev?.stage === 'ready') {
            setDownloadProgress(null);
          } else if (ev) {
            setDownloadProgress(ev);
          }
        })
          .then((unlisten: () => void) => {
            unlistenTauri = unlisten;
          })
          .catch(() => {});
      }

      const interval = setInterval(() => {
        checkForUpdates(true);
      }, checkIntervalMs);
      checkForUpdates(true);
      const handleManualNativeCheck = () => {
        void checkForUpdates(false, true);
      };
      window.addEventListener('geeksman:check-for-updates', handleManualNativeCheck);
      let removePlayListener: (() => void) | undefined;
      onFlexiblePlayStoreUpdateStateChange((state) => {
        if (state.installStatus === 11) {
          setDownloadProgress(null);
          setPlayStoreUpdateReady(true);
        } else if (state.installStatus === 2 && state.totalBytesToDownload && state.totalBytesToDownload > 0) {
          const done = Number(state.bytesDownloaded || 0);
          const total = Number(state.totalBytesToDownload);
          setDownloadProgress({
            stage: 'downloading',
            downloadedBytes: done,
            totalBytes: total,
            percent: Math.min(100, Math.round((done / total) * 100)),
          });
        }
      })
        .then((unsub) => {
          removePlayListener = unsub;
        })
        .catch(() => {});
      return () => {
        clearInterval(interval);
        window.removeEventListener('geeksman:check-for-updates', handleManualNativeCheck);
        removeCapListener?.();
        removePlayListener?.();
        unlistenTauri?.();
      };
    }

    if (!('serviceWorker' in navigator)) return;
    if (suppressAutoOnNative && isNativePlatform()) return;

    try {
      if (sessionStorage.getItem(DISMISSED_KEY) === 'true') {
        setDismissed(true);
      }
    } catch {
      // ignore storage errors
    }

    const handleSwMessage = (event: MessageEvent) => {
      const data = event?.data;
      if (data?.type === 'BUNDLE_PRECACHE_PROGRESS') {
        if (data.stage === 'ready') {
          setDownloadProgress(null);
          setBundleReady(true);
          setUpdateAvailable(true);
          setNewVersion((prev) => (data.version ? String(data.version) : prev || 'new'));
        } else {
          setDownloadProgress({
            stage: 'downloading',
            downloadedBytes: Number(data.downloadedBytes || 0),
            totalBytes: Number(data.totalBytes || 0),
            percent: Number(data.percent || 0),
          });
        }
      }
    };
    navigator.serviceWorker.addEventListener('message', handleSwMessage);

    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (!reg) return;
        swRegistrationRef.current = reg;

        if (reg.waiting) {
          setBundleReady(true);
          setUpdateAvailable(true);
          setNewVersion((prev) => prev || 'new');
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              setDownloadProgress(null);
              setBundleReady(true);
              setUpdateAvailable(true);
              fetchServiceWorkerText()
                .then((swText) => {
                  const m = swText?.match(/CACHE_NAME\s*=\s*['"]([^'"]+)['"]/);
                  const ver = m?.[1]?.replace(appPrefix, '') || '';
                  setNewVersion((prev) => ver || prev || 'new');
                })
                .catch(() => {
                  setNewVersion((prev) => prev || 'new');
                });
            }
          });
        });
      })
      .catch(() => {});

    const interval = setInterval(() => {
      checkForUpdates(true);
    }, checkIntervalMs);

    checkForUpdates(true);

    const handleFocus = () => {
      checkForUpdates(true);
    };
    window.addEventListener('focus', handleFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', handleFocus);
      navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    };
  }, [checkForUpdates, checkIntervalMs, suppressAutoOnNative]);

  const openStoreUpdate = useCallback(() => {
    if (!storeDeepLink || typeof window === 'undefined') return;
    const tauriInvoke = getTauriInvoke();
    if (tauriInvoke) {
      tauriInvoke('plugin:shell|open', { path: storeDeepLink }).catch(() => {
        window.open(storeDeepLink, '_blank');
      });
      return;
    }
    window.open(storeDeepLink, '_blank');
  }, [storeDeepLink]);

  const dismissStoreUpdate = useCallback(() => {
    setStoreDismissed(true);
  }, []);

  return {
    updateAvailable: updateAvailable && !dismissed,
    newVersion,
    currentVersion,
    isChecking,
    bundleReady,
    downloadProgress,
    storeUpdateAvailable: storeUpdateAvailable && !storeDismissed,
    storeNewVersion,
    storeDeepLink,
    playStoreUpdateReady: playStoreUpdateReady && !playStoreDismissed,
    completePlayStoreUpdate: () => {
      void completePlayStoreFlexibleUpdate();
    },
    dismissPlayStoreUpdate: () => setPlayStoreDismissed(true),
    openStoreUpdate,
    dismissStoreUpdate,
    checkForUpdates,
    applyUpdate,
    dismissUpdate,
    fetchVersionJson,
    fetchServiceWorkerText,
  };
}
