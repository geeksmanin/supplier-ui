export type CrashEntryKind = 'crash' | 'error' | 'rejection' | 'console_error' | 'network_error';

export interface CrashLogEntry {
  id: string;
  kind: CrashEntryKind;
  message: string;
  stack?: string;
  componentStack?: string;
  source?: string;
  url: string;
  route?: string;
  timestamp: string;
  appVersion: string;
  appName?: string;
  swCacheId?: string;
  platform?: string;
  tenantCode?: string;
}

const STORAGE_KEY = 'geeksman_dev_crashes_v1';
const MAX_ENTRIES = 80;

let seqCounter = 0;
let initialized = false;
let entriesCache: CrashLogEntry[] | null = null;
const listeners = new Set<(entries: CrashLogEntry[]) => void>();
const pendingTelemetry: Array<Record<string, unknown>> = [];
const sentFingerprints = new Set<string>();
let flushTimer: ReturnType<typeof setTimeout> | null = null;

function readAppBundleVersion(): string {
  if (typeof document === 'undefined') return 'unknown';
  const meta = document.querySelector('meta[name="app-bundle-version"]');
  return meta?.getAttribute('content') || (window as any).__APP_VERSION__ || 'dev';
}

function readRuntimeContext(): {
  appName: string;
  swCacheId: string;
  platform: string;
  tenantCode: string;
  apiBaseUrl: string;
  userId: string;
} {
  if (typeof window === 'undefined') {
    return { appName: 'unknown', swCacheId: '', platform: 'web', tenantCode: '', apiBaseUrl: '', userId: '' };
  }
  const win = window as any;
  const cfg = win.runtimeConfig || win.__GEEKSMAN_APP_CONFIG__ || {};
  const isCapacitor = Boolean(win.Capacitor?.isNativePlatform?.());
  const isDesktop = Boolean(win.__TAURI__ || win.__WAILS__ || win.runtime);
  const platform = isCapacitor ? 'android' : isDesktop ? 'desktop' : 'web';
  let userId = '';
  try {
    const rawUser = window.localStorage?.getItem('user');
    if (rawUser) {
      const u = JSON.parse(rawUser);
      userId = String(u?.userId || u?.id || u?.user_id || '');
    }
  } catch {
    // ignore
  }
  return {
    appName: String(cfg.appName || document.title || 'geeksman-ui').slice(0, 64),
    swCacheId: String(win.__SW_CACHE_ID__ || ''),
    platform,
    tenantCode: String(cfg.tenantCode || window.localStorage?.getItem('tenant_code') || ''),
    apiBaseUrl: String(cfg.apiBaseUrl || ''),
    userId,
  };
}

function isBrowserExtensionNoise(source?: string, stack?: string, message?: string): boolean {
  const combined = `${source || ''}\n${stack || ''}\n${message || ''}`.toLowerCase();
  return (
    combined.includes('chrome-extension://') ||
    combined.includes('moz-extension://') ||
    combined.includes('safari-extension://') ||
    combined.includes('background.js:')
  );
}

export function flushCrashTelemetry(useBeacon = false): void {
  if (flushTimer) {
    clearTimeout(flushTimer);
    flushTimer = null;
  }
  if (pendingTelemetry.length === 0 || typeof window === 'undefined') return;
  const { apiBaseUrl } = readRuntimeContext();
  if (!apiBaseUrl || /^https?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(apiBaseUrl)) {
    pendingTelemetry.length = 0;
    return;
  }
  const batch = pendingTelemetry.splice(0, 20);
  const endpoint = `${apiBaseUrl.replace(/\/$/, '')}/system/telemetry/client-crashes`;
  const body = JSON.stringify({ crashes: batch });

  if (useBeacon && typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
    try {
      const blob = new Blob([body], { type: 'application/json' });
      if (navigator.sendBeacon(endpoint, blob)) return;
    } catch {
      // fall back to fetch
    }
  }
  if (typeof fetch === 'function') {
    const canGzip = typeof CompressionStream !== 'undefined' && body.length > 1024;
    if (canGzip) {
      const stream = new Blob([body]).stream().pipeThrough(new CompressionStream('gzip'));
      new Response(stream)
        .arrayBuffer()
        .then((compressed) =>
          fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Content-Encoding': 'gzip' },
            body: compressed,
            keepalive: true,
          })
        )
        .catch(() => {});
    } else {
      fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body,
        keepalive: true,
      }).catch(() => {});
    }
  }
}

function enqueueCrashTelemetry(entry: CrashLogEntry, ctx: ReturnType<typeof readRuntimeContext>): void {
  if (isBrowserExtensionNoise(entry.source, entry.stack, entry.message)) return;
  const fp = `${entry.kind}|${entry.appVersion}|${entry.message.slice(0, 200)}`;
  if (sentFingerprints.has(fp)) return;
  if (sentFingerprints.size > 200) sentFingerprints.clear();
  sentFingerprints.add(fp);

  pendingTelemetry.push({
    app_name: ctx.appName,
    app_version: entry.appVersion,
    sw_cache_id: ctx.swCacheId,
    platform: ctx.platform,
    tenant_code: ctx.tenantCode,
    user_id: ctx.userId,
    kind: entry.kind,
    message: entry.message,
    stack: entry.stack,
    component_stack: entry.componentStack,
    source: entry.source,
    route: entry.route,
    url: entry.url,
  });
  if (pendingTelemetry.length >= 10) {
    flushCrashTelemetry(false);
    return;
  }
  if (!flushTimer) {
    flushTimer = setTimeout(() => flushCrashTelemetry(false), 30000);
  }
}

function loadFromStorage(): CrashLogEntry[] {
  if (entriesCache) return entriesCache;
  if (typeof window === 'undefined' || !window.localStorage) {
    entriesCache = [];
    return entriesCache;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      entriesCache = [];
      return entriesCache;
    }
    const parsed = JSON.parse(raw);
    entriesCache = Array.isArray(parsed) ? parsed.slice(0, MAX_ENTRIES) : [];
  } catch {
    entriesCache = [];
  }
  return entriesCache;
}

function saveToStorage(entries: CrashLogEntry[]): void {
  entriesCache = entries;
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore quota exceeded
    }
  }
  listeners.forEach((cb) => {
    try {
      cb(entries);
    } catch {
      // Ignore subscriber error
    }
  });
}

function nextEntryId(): string {
  seqCounter += 1;
  return `err-${Date.now()}-${seqCounter}`;
}

export function recordCrashEntry(params: {
  kind: CrashEntryKind;
  message: string;
  stack?: string;
  componentStack?: string;
  source?: string;
}): CrashLogEntry {
  const current = loadFromStorage();
  const ctx = readRuntimeContext();
  const url = typeof window !== 'undefined' ? window.location.href : '';
  const route = typeof window !== 'undefined' ? (window.location.hash || window.location.pathname) : '';
  const entry: CrashLogEntry = {
    id: nextEntryId(),
    kind: params.kind,
    message: String(params.message || 'Unknown error').slice(0, 2000),
    stack: params.stack ? String(params.stack).slice(0, 6000) : undefined,
    componentStack: params.componentStack ? String(params.componentStack).slice(0, 4000) : undefined,
    source: params.source,
    url,
    route,
    timestamp: new Date().toISOString(),
    appVersion: readAppBundleVersion(),
    appName: ctx.appName,
    swCacheId: ctx.swCacheId,
    platform: ctx.platform,
    tenantCode: ctx.tenantCode,
  };
  const updated = [entry, ...current].slice(0, MAX_ENTRIES);
  saveToStorage(updated);
  enqueueCrashTelemetry(entry, ctx);
  return entry;
}

export function getCrashEntries(): CrashLogEntry[] {
  return [...loadFromStorage()];
}

export function clearCrashEntries(): void {
  saveToStorage([]);
}

export function subscribeCrashEntries(cb: (entries: CrashLogEntry[]) => void): () => void {
  listeners.add(cb);
  cb(getCrashEntries());
  return () => {
    listeners.delete(cb);
  };
}

function stringifyArg(arg: unknown): string {
  if (arg instanceof Error) {
    return `${arg.name}: ${arg.message}`;
  }
  if (typeof arg === 'string') return arg;
  try {
    return JSON.stringify(arg);
  } catch {
    return String(arg);
  }
}

export function initCrashLogger(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const win = window as any;
  if (win.__geeksmanCrashLoggerInstalled) return;
  win.__geeksmanCrashLoggerInstalled = true;

  window.addEventListener('error', (event: ErrorEvent) => {
    const err = event.error;
    recordCrashEntry({
      kind: 'error',
      message: event.message || err?.message || 'Uncaught window error',
      stack: err?.stack,
      source: event.filename ? `${event.filename}:${event.lineno}:${event.colno}` : 'window.error',
    });
  });

  window.addEventListener('unhandledrejection', (event: PromiseRejectionEvent) => {
    const reason = event.reason;
    const msg = reason instanceof Error
      ? `${reason.name}: ${reason.message}`
      : stringifyArg(reason || 'Unhandled promise rejection');
    recordCrashEntry({
      kind: 'rejection',
      message: msg,
      stack: reason instanceof Error ? reason.stack : undefined,
      source: 'unhandledrejection',
    });
  });

  const origConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    try {
      const firstErr = args.find((a): a is Error => a instanceof Error);
      const msg = args.map(stringifyArg).join(' ').trim();
      if (msg) {
        recordCrashEntry({
          kind: 'console_error',
          message: msg,
          stack: firstErr?.stack,
          source: 'console.error',
        });
      }
    } catch {
      // Never break console.error
    }
    origConsoleError.apply(console, args);
  };

  window.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') {
      flushCrashTelemetry(true);
    }
  });
  window.addEventListener('pagehide', () => flushCrashTelemetry(true));
}

// Auto-install on module load in browser environments
if (typeof window !== 'undefined') {
  initCrashLogger();
}
