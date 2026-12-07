import { useState, useEffect, useCallback } from 'react';
import { isNativePlatform, getCapacitor, waitForCapacitor } from './platform';

export const Directory = {
  Documents: 'DOCUMENTS',
  Data: 'DATA',
  Library: 'LIBRARY',
  Cache: 'CACHE',
  External: 'EXTERNAL',
  ExternalStorage: 'EXTERNAL_STORAGE',
} as const;
export type Directory = (typeof Directory)[keyof typeof Directory];

const MIN_APK_BYTES = 1024 * 1024;

function isValidApkBytes(bytes: Uint8Array, expectedTotal: number): boolean {
  if (bytes.byteLength < MIN_APK_BYTES) return false;
  if (expectedTotal > 0 && bytes.byteLength !== expectedTotal) return false;
  // APK files are ZIP archives starting with PK\x03\x04
  return bytes[0] === 0x50 && bytes[1] === 0x4b && bytes[2] === 0x03 && bytes[3] === 0x04;
}

function uint8ArrayToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  const parts: string[] = [];
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    parts.push(String.fromCharCode(...bytes.subarray(i, i + chunkSize)));
  }
  return btoa(parts.join(''));
}

export interface AppVersionInfo {
  app_name?: string;
  package_id?: string;
  version: string;
  version_code?: number;
  min_version?: string;
  min_version_code?: number;
  download_url?: string;
  apk_url?: string;
  release_notes?: string;
  changelog?: string;
  force_update?: boolean;
}

interface AppInstallerPluginInterface {
  installApk(options: { filePath: string }): Promise<void>;
}

const getAppPlugin = () => {
  const cap = getCapacitor();
  if (cap?.Plugins?.App) return cap.Plugins.App;
  if (typeof cap?.registerPlugin === 'function') {
    try {
      return cap.registerPlugin('App');
    } catch (e) {
      console.warn('Failed to dynamically register App plugin:', e);
    }
  }
  return typeof window !== 'undefined' ? (window as any).App : null;
};

const getFilesystemPlugin = () => {
  const cap = getCapacitor();
  if (cap?.Plugins?.Filesystem) return cap.Plugins.Filesystem;
  if (typeof cap?.registerPlugin === 'function') {
    try {
      return cap.registerPlugin('Filesystem');
    } catch (e) {
      console.warn('Failed to dynamically register Filesystem plugin:', e);
    }
  }
  return typeof window !== 'undefined' ? (window as any).Filesystem : null;
};

const getAppInstallerPlugin = (): AppInstallerPluginInterface | null => {
  const cap = getCapacitor();
  if (cap?.Plugins?.AppInstaller) return cap.Plugins.AppInstaller;
  if (typeof cap?.registerPlugin === 'function') {
    try {
      return cap.registerPlugin('AppInstaller');
    } catch (e) {
      console.warn('Failed to dynamically register AppInstaller plugin:', e);
    }
  }
  return typeof window !== 'undefined' ? (window as any).AppInstaller : null;
};

/**
 * openExternalUrl
 * Opens a URL outside the WebView in the most reliable way available.
 * Priority: Capacitor App.openUrl → Capacitor Browser.open → window.open(_blank)
 * This is the correct replacement for window.open(url, '_system') which silently
 * fails to trigger the Android package installer in many Capacitor environments.
 */
async function openExternalUrl(url: string): Promise<void> {
  const cap = getCapacitor();
  // 1. Try Capacitor App.openUrl (triggers system intent — opens APK installer on Android)
  const AppPlugin = getAppPlugin();
  if (AppPlugin && typeof AppPlugin.openUrl === 'function') {
    try {
      await AppPlugin.openUrl({ url });
      return;
    } catch (e) {
      console.warn('App.openUrl failed, trying Browser:', e);
    }
  }
  // 2. Try Capacitor Browser plugin
  const BrowserPlugin = cap?.Plugins?.Browser ||
    (typeof cap?.registerPlugin === 'function' ? (() => { try { return cap.registerPlugin('Browser'); } catch { return null; } })() : null) ||
    (typeof window !== 'undefined' ? (window as any).CapacitorBrowser : null);
  if (BrowserPlugin && typeof BrowserPlugin.open === 'function') {
    try {
      await BrowserPlugin.open({ url });
      return;
    } catch (e) {
      console.warn('Browser.open failed, falling back to window.open:', e);
    }
  }
  // 3. Last resort
  window.open(url, '_blank');
}

/**
 * Compare two semver strings (e.g. "1.0.2" vs "1.0.1").
 * Returns >0 if v1 > v2, <0 if v1 < v2, and 0 if equal.
 */
export function compareSemver(v1 = '0.0.0', v2 = '0.0.0'): number {
  const clean1 = (v1 || '0.0.0').replace(/^[vV]/, '').split('-')[0].trim();
  const clean2 = (v2 || '0.0.0').replace(/^[vV]/, '').split('-')[0].trim();
  const parts1 = clean1.split('.').map((p) => parseInt(p, 10) || 0);
  const parts2 = clean2.split('.').map((p) => parseInt(p, 10) || 0);
  const maxLen = Math.max(parts1.length, parts2.length);

  for (let i = 0; i < maxLen; i++) {
    const num1 = parts1[i] || 0;
    const num2 = parts2[i] || 0;
    if (num1 > num2) return 1;
    if (num1 < num2) return -1;
  }
  return 0;
}

export interface UseAppUpdaterOptions {
  versionUrl?: string;
  fallbackVersion?: string;
  fallbackBuild?: number;
  autoCheck?: boolean;
}

export const useAppUpdater = (options: UseAppUpdaterOptions = {}) => {
  const {
    versionUrl = '/downloads/version.json',
    fallbackVersion = '1.0.0',
    fallbackBuild = 1,
    autoCheck = true,
  } = options;

  const [installedVersion, setInstalledVersion] = useState<string>(fallbackVersion);
  const [installedBuild, setInstalledBuild] = useState<number>(fallbackBuild);
  const [updateAvailable, setUpdateAvailable] = useState<boolean>(false);
  const [isMandatory, setIsMandatory] = useState<boolean>(false);
  const [versionInfo, setVersionInfo] = useState<AppVersionInfo | null>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);
  const [downloadProgress, setDownloadProgress] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState<boolean>(false);

  // 1. Resolve current installed native app version via Capacitor App plugin
  useEffect(() => {
    let mounted = true;
    async function loadInstalledInfo() {
      if (isNativePlatform()) {
        await waitForCapacitor(1500);
        try {
          const AppPlugin = getAppPlugin();
          if (AppPlugin && typeof AppPlugin.getInfo === 'function') {
            const info = await AppPlugin.getInfo();
            if (mounted && info) {
              if (info.version) {
                setInstalledVersion(info.version);
              }
              const buildNum = parseInt(info.build, 10);
              if (!isNaN(buildNum) && buildNum > 0) {
                setInstalledBuild(buildNum);
              }
            }
          }
        } catch (err) {
          console.warn('Failed to get native App info:', err);
        }
      }
    }
    loadInstalledInfo();
    return () => {
      mounted = false;
    };
  }, [fallbackVersion]);

  // 2. Fetch and compare remote version
  const checkForUpdates = useCallback(async () => {
    // Only check native updates on native mobile platforms (Capacitor Android / iOS)
    if (!isNativePlatform()) {
      return;
    }

    setError(null);
    try {
      // Add cache buster timestamp
      const url = `${versionUrl}?_t=${Date.now()}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) {
        return;
      }
      const data: AppVersionInfo = await res.json();
      if (!data || !data.version) {
        return;
      }

      setVersionInfo(data);

      // Check session and local storage dismissal
      try {
        if (sessionStorage.getItem('dismissed_native_version') === data.version) {
          setDismissed(true);
          return;
        }
        // Suppress banner if update was initiated within the last 10 minutes in this session
        const updatingVer = sessionStorage.getItem('updating_native_version');
        const updatingAtStr = sessionStorage.getItem('updating_native_version_at');
        if (updatingVer === data.version && updatingAtStr) {
          const updatingAt = parseInt(updatingAtStr, 10);
          if (!isNaN(updatingAt) && Date.now() - updatingAt < 10 * 60 * 1000) {
            setDismissed(true);
            return;
          }
        }
        const dismissedAtStr = localStorage.getItem(`dismissed_native_version_${data.version}`);
        if (dismissedAtStr && !data.force_update) {
          const dismissedAt = parseInt(dismissedAtStr, 10);
          const elapsedMs = Date.now() - dismissedAt;
          const SNOOZE_WINDOW_MS = 24 * 60 * 60 * 1000; // 24 hours snooze for non-mandatory updates
          if (!isNaN(dismissedAt) && elapsedMs < SNOOZE_WINDOW_MS) {
            setDismissed(true);
            return;
          }
        }
      } catch {}

      // Wait for Capacitor bridge on native platforms before checking
      await waitForCapacitor(1500);

      // Resolve live native app version directly to avoid initial render race conditions
      let currentVersion = installedVersion;
      let currentBuild = installedBuild;
      let verifiedNative = false;

      try {
        const AppPlugin = getAppPlugin();
        if (AppPlugin && typeof AppPlugin.getInfo === 'function') {
          const info = await AppPlugin.getInfo();
          if (info && info.version) {
            currentVersion = info.version;
            setInstalledVersion(info.version);
            verifiedNative = true;
            const buildNum = parseInt(info.build, 10);
            if (!isNaN(buildNum) && buildNum > 0) {
              currentBuild = buildNum;
              setInstalledBuild(buildNum);
            }
          }
        }
      } catch (err) {
        console.warn('Failed to get native App info during update check:', err);
      }

      // Require live Capacitor App.getInfo() before triggering an update banner so fallback defaults cannot cause false prompts
      if (!verifiedNative) {
        console.warn('[useAppUpdater] Could not verify installed app version from Capacitor App plugin; skipping auto-update trigger.');
        return;
      }

      // Check if remote version is newer than installed version.
      // When both APKs carry a monotonic versionCode, build number is authoritative so stale/copied version.json cannot trigger false banners.
      const semverDiff = compareSemver(data.version, currentVersion);
      let isNewer = false;
      if (data.version_code && currentBuild > 0) {
        isNewer = data.version_code > currentBuild;
      } else {
        isNewer = semverDiff > 0;
      }

      if (isNewer) {
        setUpdateAvailable(true);

        // Check if mandatory:
        // Either force_update is explicitly true, or installed version is lower than min_version
        let mandatory = !!data.force_update;
        if (data.min_version && compareSemver(data.min_version, currentVersion) > 0) {
          mandatory = true;
        }
        if (data.min_version_code && currentBuild > 0 && data.min_version_code > currentBuild) {
          mandatory = true;
        }
        setIsMandatory(mandatory);
      } else {
        setUpdateAvailable(false);
        setIsMandatory(false);
      }
    } catch (err: any) {
      console.warn('Update check failed (silent):', err);
    }
  }, [versionUrl, installedVersion, installedBuild, fallbackVersion]);

  // Run autoCheck on mount and on resume
  useEffect(() => {
    if (isNativePlatform() && autoCheck) {
      checkForUpdates();

      // Listen for app state changes (resume from background)
      let resumeListener: any = null;
      try {
        const AppPlugin = getAppPlugin();
        if (AppPlugin && typeof AppPlugin.addListener === 'function') {
          const res = AppPlugin.addListener('appStateChange', (state: any) => {
            if (state?.isActive) {
              checkForUpdates();
            }
          });
          if (res && typeof res.then === 'function') {
            res.then((handle: any) => {
              resumeListener = handle;
            }).catch(() => {});
          } else {
            resumeListener = res;
          }
        }
      } catch {
        // App listener may not be supported on web
      }

      return () => {
        if (resumeListener?.remove) {
          resumeListener.remove();
        }
      };
    }
  }, [autoCheck, checkForUpdates]);

  // 3. In-App Download and Install Handler
  const downloadAndInstall = useCallback(async () => {
    // Only perform APK download and native install on native platforms
    if (!isNativePlatform()) {
      return;
    }

    const apkUrl = versionInfo?.apk_url || versionInfo?.download_url;
    if (!apkUrl) {
      setError('No APK download URL provided in version info');
      return;
    }

    // Resolve full URL if relative
    let baseUrl = window.location.origin;
    if (versionUrl && versionUrl.startsWith('http')) {
      try {
        baseUrl = new URL(versionUrl).origin;
      } catch {}
    }
    const resolvedUrl = apkUrl.startsWith('http')
      ? apkUrl
      : `${baseUrl}${apkUrl.startsWith('/') ? '' : '/'}${apkUrl}`;

    setIsDownloading(true);
    setDownloadProgress(0);
    setError(null);

    try {
      const response = await fetch(resolvedUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch APK: HTTP ${response.status}`);
      }

      const contentLengthHeader = response.headers.get('content-length');
      const totalBytes = contentLengthHeader ? parseInt(contentLengthHeader, 10) : 0;

      if (!response.body) {
        throw new Error('Response body is null');
      }

      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let receivedBytes = 0;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          receivedBytes += value.length;
          if (totalBytes > 0) {
            const pct = Math.min(100, Math.round((receivedBytes / totalBytes) * 100));
            setDownloadProgress(pct);
          } else {
            // Indeterminate progress simulation up to 90%
            setDownloadProgress((prev) => Math.min(90, prev + 5));
          }
        }
      }

      setDownloadProgress(100);

      // Concatenate chunks
      const allChunks = new Uint8Array(receivedBytes);
      let position = 0;
      for (const chunk of chunks) {
        allChunks.set(chunk, position);
        position += chunk.length;
      }

      if (!isValidApkBytes(allChunks, totalBytes)) {
        throw new Error('Downloaded file is incomplete or not a valid APK package.');
      }

      const base64Data = uint8ArrayToBase64(allChunks);

      const fileName = `update-${versionInfo?.version || 'latest'}.apk`;

      const Filesystem = getFilesystemPlugin();
      if (!Filesystem || typeof Filesystem.writeFile !== 'function') {
        // Filesystem plugin unavailable — open directly via external intent
        await openExternalUrl(resolvedUrl);
        return;
      }

      // Write APK into application Cache directory
      await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache,
      });

      // Get content/file URI
      const uriResult = await Filesystem.getUri({
        path: fileName,
        directory: Directory.Cache,
      });

      // Invoke native AppInstallerPlugin to start Android Package Installer
      try {
        if (versionInfo?.version) {
          sessionStorage.setItem('updating_native_version', versionInfo.version);
          sessionStorage.setItem('updating_native_version_at', Date.now().toString());
        }
      } catch {}
      const AppInstaller = getAppInstallerPlugin();
      if (AppInstaller && typeof AppInstaller.installApk === 'function') {
        try {
          await AppInstaller.installApk({ filePath: uriResult.uri });
        } catch (nativeErr: any) {
          console.warn('Native AppInstaller plugin failed, falling back to external URL:', nativeErr);
          await openExternalUrl(resolvedUrl);
        }
      } else {
        // AppInstaller plugin not registered — open APK URL via system intent
        await openExternalUrl(resolvedUrl);
      }
    } catch (err: any) {
      console.error('In-app download & install failed:', err);
      setError(err?.message || 'Download failed');
      await openExternalUrl(resolvedUrl);
    } finally {
      setIsDownloading(false);
    }
  }, [versionInfo, versionUrl]);

  const dismissUpdate = useCallback(() => {
    if (!isMandatory) {
      setDismissed(true);
      try {
        const ver = versionInfo?.version || '';
        sessionStorage.setItem('dismissed_native_version', ver);
        if (ver) {
          localStorage.setItem(`dismissed_native_version_${ver}`, Date.now().toString());
        }
      } catch {}
    }
  }, [isMandatory, versionInfo]);

  return {
    updateAvailable: updateAvailable && (!dismissed || isMandatory),
    isMandatory,
    installedVersion,
    installedBuild,
    latestVersion: versionInfo?.version || '',
    changelog: versionInfo?.changelog || versionInfo?.release_notes || '',
    versionInfo,
    isDownloading,
    downloadProgress,
    error,
    checkForUpdates,
    downloadAndInstall,
    dismissUpdate,
  };
};
