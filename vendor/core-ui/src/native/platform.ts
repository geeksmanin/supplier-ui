// Safely resolve Capacitor from window / global
export const getCapacitor = () => {
  if (typeof window !== 'undefined') {
    if ((window as any).Capacitor) return (window as any).Capacitor;
  }
  return null;
};

// Wait for Capacitor bridge to inject on native platforms
export const waitForCapacitor = async (maxWaitMs = 2000): Promise<any> => {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const cap = getCapacitor();
    if (cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) {
      return cap;
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  return getCapacitor();
};

export const isNativePlatform = (): boolean => {
  if (typeof window === 'undefined') return false;
  const cap = getCapacitor();
  if (cap && typeof cap.isNativePlatform === 'function') {
    return cap.isNativePlatform();
  }
  if (cap && typeof cap.getPlatform === 'function') {
    return cap.getPlatform() !== 'web';
  }
  // Check Capacitor/Cordova custom schemes
  if (
    window.location.protocol === 'capacitor:' ||
    window.location.protocol === 'ionic:' ||
    window.location.protocol === 'file:'
  ) {
    return true;
  }
  // Check User-Agent for Capacitor, Android WebView (wv), or native wrapper
  const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '';
  if (/Capacitor/i.test(ua)) return true;
  if (/Android/i.test(ua) && /wv/i.test(ua)) return true;
  if (/Android/i.test(ua) && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return true;
  }
  return false;
};

export interface DesktopShellInfo {
  kind: 'wails';
  os?: string;
  appName?: string;
  port?: number;
  serviceEnabled?: boolean;
  userAgentToken?: string;
}

export const getDesktopShellInfo = (): DesktopShellInfo | null => {
  if (typeof window === 'undefined') return null;
  const injected = (window as any).__GEEKSMAN_SHELL__;
  if (injected && injected.kind === 'wails') {
    return injected as DesktopShellInfo;
  }
  if ((window as any).wails || (window as any).runtime?.WindowExecJS) {
    return { kind: 'wails' };
  }
  const ua = (typeof navigator !== 'undefined' ? navigator.userAgent : '') || '';
  if (/GeeksmanDesktop/i.test(ua) || /\bWails\b/i.test(ua)) {
    return { kind: 'wails' };
  }
  return null;
};

export const isTauriDesktop = (): boolean => {
  if (typeof window === 'undefined') return false;
  return Boolean((window as any).__TAURI_INTERNALS__ || (window as any).__TAURI__);
};

export const isWailsDesktop = (): boolean => getDesktopShellInfo() !== null;

export const isDesktopPlatform = (): boolean => isWailsDesktop() || isTauriDesktop();

export const getNativePlatform = (): 'desktop' | 'android' | 'ios' | 'web' => {
  if (isWailsDesktop()) {
    return 'desktop';
  }
  const cap = getCapacitor();
  if (cap && typeof cap.getPlatform === 'function') {
    const p = cap.getPlatform();
    if (p === 'android' || p === 'ios') return p;
  }
  return 'web';
};

/**
 * Returns true when running in local dev or inside a native shell (Tauri/Capacitor)
 * where Service Workers must not intercept OTA bundle assets.
 */
export const shouldDisableServiceWorker = (): boolean => {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname.toLowerCase();
  const proto = window.location.protocol;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host.endsWith('.localhost') ||
    proto === 'tauri:' ||
    proto === 'appbundle:' ||
    proto === 'capacitor:' ||
    proto === 'ionic:' ||
    proto === 'file:' ||
    Boolean((window as any).__TAURI_INTERNALS__) ||
    isNativePlatform()
  );
};
