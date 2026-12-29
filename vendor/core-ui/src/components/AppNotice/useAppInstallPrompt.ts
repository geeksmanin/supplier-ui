import { useState, useEffect, useCallback } from 'react';
import { dispatchGlobalToast } from '../Toast/Toast';
import { ClientPlatform } from './types';

export const detectPlatform = (): ClientPlatform => {
  if (typeof window === 'undefined') return 'unknown';
  const ua = (window.navigator.userAgent || '').toLowerCase();
  const platform = ((window.navigator as any).userAgentData?.platform || window.navigator.platform || '').toLowerCase();
  if (/android/.test(ua)) return 'android';
  if (/iphone|ipad|ipod/.test(ua)) return 'ios';
  if (platform.includes('win') || ua.includes('windows')) return 'windows';
  if (platform.includes('mac') || ua.includes('macintosh')) return 'macos';
  if (platform.includes('linux') || ua.includes('linux')) return 'linux';
  return 'unknown';
};

export interface UseAppInstallPromptOptions {
  dismissStorageKey?: string;
  snoozeHours?: number;
  hasNativeApk?: boolean;
  apkDownloadUrl?: string;
  onInstallPwa?: () => void;
  onDownloadApk?: () => void;
}

export interface UseAppInstallPromptReturn {
  isStandalone: boolean;
  isDismissed: boolean;
  isInstallable: boolean;
  canPromptPwa: boolean;
  platform: ClientPlatform;
  isNativeAppInstalled: boolean;
  openNativeApp: (protocolUrl?: string) => void;
  installPwa: () => Promise<boolean>;
  downloadApk: () => void;
  dismiss: () => void;
  resetDismiss: () => void;
  instructionText: string | null;
  clearInstructions: () => void;
}

export const isDesktopApp = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(
      (window as any).__TAURI__ ||
      (window as any).__TAURI_INTERNALS__ ||
      window.location.protocol === 'tauri:' ||
      window.location.hostname === 'tauri.localhost' ||
      window.location.hostname.endsWith('.tauri.localhost') ||
      (window as any).wails ||
      (window as any).go ||
      window.location.hostname === 'wails' ||
      window.location.protocol === 'wails:' ||
      window.location.hostname.includes('wails')
    );
  } catch (e) {
    return false;
  }
};

export const checkIsStandalone = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(
      window.matchMedia?.('(display-mode: standalone)')?.matches ||
      (window.navigator as any).standalone === true ||
      document.referrer.includes('android-app://') ||
      Boolean((window as any).Capacitor?.isNativePlatform?.()) ||
      isDesktopApp()
    );
  } catch (e) {
    return false;
  }
};

export const isIosSafari = (): boolean => {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const isWebkit = /safari/.test(ua) && !/chrome|crios|fxios|android/.test(ua);
  return isIos && isWebkit;
};

export const isForceInstallRequested = (): boolean => {
  if (typeof window === 'undefined') return false;
  try {
    const search = window.location.search;
    const hash = window.location.hash;
    const params = new URLSearchParams(search);
    if (params.has('install') || params.has('banner') || params.has('prompt')) return true;
    if (hash.includes('?')) {
      const hashParams = new URLSearchParams(hash.split('?')[1]);
      if (hashParams.has('install') || hashParams.has('banner') || hashParams.has('prompt')) return true;
    }
  } catch (e) {}
  return false;
};

export const isLocalhostEnvironment = (): boolean => {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host.endsWith('.local');
};

export const showAppInstallBanner = () => {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('show_app_install_banner'));
  }
};

export const useAppInstallPrompt = (options: UseAppInstallPromptOptions = {}): UseAppInstallPromptReturn => {
  const {
    dismissStorageKey = 'app_install_dismissed_until',
    snoozeHours = 24,
    apkDownloadUrl = '/downloads/app.apk',
    onInstallPwa,
    onDownloadApk,
  } = options;

  const isForced = isForceInstallRequested();
  const isLocalhost = isLocalhostEnvironment();

  // If forced or localhost, wipe stale dismissal from localStorage
  if (typeof window !== 'undefined' && (isForced || isLocalhost)) {
    try {
      localStorage.removeItem(dismissStorageKey);
    } catch (e) {}
  }

  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (isForced) return false;
    return checkIsStandalone();
  });

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [instructionText, setInstructionText] = useState<string | null>(null);
  const [platform] = useState<ClientPlatform>(() => detectPlatform());
  const [isNativeAppInstalled, setIsNativeAppInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined' || isDesktopApp()) return false;
    try {
      return localStorage.getItem('native_app_installed') === 'true';
    } catch (e) {
      return false;
    }
  });

  useEffect(() => {
    if (typeof window === 'undefined' || isDesktopApp()) return;
    const nav = window.navigator as any;
    if (typeof nav.getInstalledRelatedApps === 'function') {
      nav.getInstalledRelatedApps().then((apps: any[]) => {
        if (Array.isArray(apps) && apps.length > 0) {
          setIsNativeAppInstalled(true);
        }
      }).catch(() => {});
    }
  }, []);

  const [isDismissed, setIsDismissed] = useState<boolean>(() => {
    if (isForced || isLocalhost) return false;
    if (typeof window === 'undefined') return false;
    try {
      const stored = localStorage.getItem(dismissStorageKey);
      if (stored) {
        const until = Number(stored);
        if (!isNaN(until) && until > Date.now()) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  });

  // Listen for programmatic open events (e.g. from header dropdown menu)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleForceOpen = () => {
      setIsDismissed(false);
      setIsStandalone(false);
      try {
        localStorage.removeItem(dismissStorageKey);
      } catch (e) {}
    };

    window.addEventListener('show_app_install_banner', handleForceOpen);
    window.addEventListener('show_app_install_prompt', handleForceOpen);

    return () => {
      window.removeEventListener('show_app_install_banner', handleForceOpen);
      window.removeEventListener('show_app_install_prompt', handleForceOpen);
    };
  }, [dismissStorageKey]);

  // Track standalone display mode changes
  useEffect(() => {
    if (typeof window === 'undefined' || isForced) return;

    const mq = window.matchMedia?.('(display-mode: standalone)');
    const handleDisplayChange = (e: MediaQueryListEvent) => {
      setIsStandalone(e.matches || checkIsStandalone());
    };

    if (mq?.addEventListener) {
      mq.addEventListener('change', handleDisplayChange);
      return () => mq.removeEventListener('change', handleDisplayChange);
    }
  }, [isForced]);

  // Capture beforeinstallprompt event
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    const handleAppInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Trigger PWA installation
  const installPwa = useCallback(async (): Promise<boolean> => {
    if (onInstallPwa) onInstallPwa();

    if (deferredPrompt && typeof deferredPrompt.prompt === 'function') {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          setIsStandalone(true);
          setDeferredPrompt(null);
          return true;
        }
        return false;
      } catch (err) {
        console.warn('[useAppInstallPrompt] Failed to trigger prompt:', err);
      }
    }

    // Fallback guidance if beforeinstallprompt is not supported or not yet triggered
    if (isIosSafari()) {
      setInstructionText('To install on iPhone/iPad: Tap the Share button (⎋ / ↑) at the bottom, then choose "Add to Home Screen".');
    } else {
      setInstructionText('To install: Tap your browser menu (⋮ or ...) and select "Install App" or "Add to Home screen".');
    }
    return false;
  }, [deferredPrompt, onInstallPwa]);

  // Download APK or open Play Store / App Store listing
  const downloadApk = useCallback(async () => {
    if (onDownloadApk) onDownloadApk();
    if (typeof document === 'undefined') return;

    const isExternalStore = /^https?:\/\/(play\.google\.com|apps\.apple\.com)/i.test(apkDownloadUrl);
    if (isExternalStore) {
      window.open(apkDownloadUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    try {
      // Preflight check: verify the target is actually an APK file and not an SPA index.html fallback
      const res = await fetch(apkDownloadUrl, { method: 'HEAD' });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || contentType.includes('text/html')) {
        console.warn(`[APK Download] ${apkDownloadUrl} returned status ${res.status} (${contentType}). Blocking HTML download.`);
        dispatchGlobalToast(
          'Android APK package is currently building on GitHub Actions or not available in this environment. Please install as Web App for now.',
          'warning',
          'APK Not Ready'
        );
        return;
      }
    } catch (e) {
      console.warn('[APK Download] Preflight check error, proceeding with direct download:', e);
    }

    const link = document.createElement('a');
    link.href = apkDownloadUrl;
    link.setAttribute('download', apkDownloadUrl.split('/').pop() || 'app.apk');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [apkDownloadUrl, onDownloadApk]);

  // Dismiss install notice
  const dismiss = useCallback(() => {
    setIsDismissed(true);
    setInstructionText(null);
    // Don't snooze for 24h on localhost so developers can easily test on refresh
    const effectiveHours = isLocalhostEnvironment() ? 0 : snoozeHours;
    if (typeof window !== 'undefined' && effectiveHours > 0) {
      try {
        const snoozeUntil = Date.now() + effectiveHours * 3600 * 1000;
        localStorage.setItem(dismissStorageKey, String(snoozeUntil));
      } catch (e) {}
    }
  }, [dismissStorageKey, snoozeHours]);

  const resetDismiss = useCallback(() => {
    setIsDismissed(false);
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(dismissStorageKey);
      } catch (e) {}
    }
  }, [dismissStorageKey]);

  const clearInstructions = useCallback(() => {
    setInstructionText(null);
  }, []);

  const openNativeApp = useCallback((protocolUrl = 'geeksman://open') => {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem('native_app_installed', 'true');
    } catch (e) {}
    window.location.href = protocolUrl;
  }, []);

  return {
    isStandalone,
    isDismissed,
    isInstallable: !isStandalone,
    canPromptPwa: Boolean(deferredPrompt),
    platform,
    isNativeAppInstalled,
    openNativeApp,
    installPwa,
    downloadApk,
    dismiss,
    resetDismiss,
    instructionText,
    clearInstructions,
  };
};
