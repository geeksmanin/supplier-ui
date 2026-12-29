export type CrashEntryKind = 'crash' | 'error' | 'rejection' | 'console_error';

export interface CrashLogEntry {
  id: string;
  kind: CrashEntryKind;
  message: string;
  stack?: string;
  componentStack?: string;
  source?: string;
  url: string;
  timestamp: string;
  appVersion: string;
}

const STORAGE_KEY = 'geeksman_dev_crashes_v1';
const MAX_ENTRIES = 80;

let seqCounter = 0;
let initialized = false;
let entriesCache: CrashLogEntry[] | null = null;
const listeners = new Set<(entries: CrashLogEntry[]) => void>();

function readAppBundleVersion(): string {
  if (typeof document === 'undefined') return 'unknown';
  const meta = document.querySelector('meta[name="app-bundle-version"]');
  return meta?.getAttribute('content') || (window as any).__APP_VERSION__ || 'dev';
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
  const entry: CrashLogEntry = {
    id: nextEntryId(),
    kind: params.kind,
    message: String(params.message || 'Unknown error').slice(0, 2000),
    stack: params.stack ? String(params.stack).slice(0, 6000) : undefined,
    componentStack: params.componentStack ? String(params.componentStack).slice(0, 4000) : undefined,
    source: params.source,
    url: typeof window !== 'undefined' ? window.location.href : '',
    timestamp: new Date().toISOString(),
    appVersion: readAppBundleVersion(),
  };
  const updated = [entry, ...current].slice(0, MAX_ENTRIES);
  saveToStorage(updated);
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
}

// Auto-install on module load in browser environments
if (typeof window !== 'undefined') {
  initCrashLogger();
}
