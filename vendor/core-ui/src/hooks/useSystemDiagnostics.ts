import { useCallback, useEffect, useState } from 'react';
import { LocalDBFactory } from '../local-db';
import { getCurrentUser } from '../utils/auth';
import {
  clearMediaCache,
  getMediaCacheStats,
  listCachedMedia,
  type CachedMediaEntry,
} from '../utils/mediaCache';
import { shouldDisableServiceWorker } from '../native/platform';

export type DiagnosticDBScope = 'AppDB' | 'TenantDB' | 'UserDB';

export interface DiagnosticDBEntry {
  scope: DiagnosticDBScope;
  dbName: string;
  platform: string;
  migrations: Array<{ module: string; version: number; applied_at: string }>;
  tables: Array<{ name: string; rowCount: number }>;
  error?: string;
}

export interface DiagnosticQueryResult {
  scope: DiagnosticDBScope;
  tableName?: string;
  sql: string;
  columns: string[];
  rows: Record<string, unknown>[];
  durationMs: number;
  error?: string;
}

export interface DiagnosticSWEntry {
  scope: string;
  activeScript: string;
  waitingScript: string;
}

export interface DiagnosticOtaInfo {
  origin: string;
  protocol: string;
  disableSW: boolean;
  nativeShell: 'tauri' | 'capacitor' | 'web';
  activeBundleSha: string;
  activeBundlePath: string;
  swRegistrations: DiagnosticSWEntry[];
  cacheStorageKeys: string[];
}

function getDbForScope(scope: DiagnosticDBScope) {
  const user = getCurrentUser();
  const tenantCode = user.tenantCode || '';
  const userId = user.userId || '';
  if (scope === 'AppDB') return LocalDBFactory.getAppDB();
  if (scope === 'TenantDB') {
    if (!tenantCode) throw new Error('Tenant not resolved');
    return LocalDBFactory.getTenantDB(tenantCode);
  }
  if (!tenantCode || !userId) throw new Error('User not resolved');
  return LocalDBFactory.getUserDB(tenantCode, userId);
}

/**
 * Shared diagnostics hook for inspecting Local SQLite DBs, OPFS/Media caches,
 * CacheStorage, Service Workers, and Native OTA bundle state across all Geeksman apps.
 */
export function useSystemDiagnostics(isOpen: boolean) {
  const [isLoading, setIsLoading] = useState(false);
  const [dbEntries, setDbEntries] = useState<DiagnosticDBEntry[]>([]);
  const [queryResult, setQueryResult] = useState<DiagnosticQueryResult | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);
  const [mediaStats, setMediaStats] = useState<{ count: number; totalBytes: number; driver: string }>({
    count: 0,
    totalBytes: 0,
    driver: 'opfs',
  });
  const [mediaItems, setMediaItems] = useState<CachedMediaEntry[]>([]);
  const [otaInfo, setOtaInfo] = useState<DiagnosticOtaInfo>({
    origin: '',
    protocol: '',
    disableSW: false,
    nativeShell: 'web',
    activeBundleSha: '',
    activeBundlePath: '',
    swRegistrations: [],
    cacheStorageKeys: [],
  });

  const refresh = useCallback(async () => {
    if (typeof window === 'undefined') return;
    setIsLoading(true);
    try {
      // 1. Collect OTA & SW state
      const tauriInvoke = (window as any).__TAURI_INTERNALS__?.invoke;
      const capWebBundle = (window as any).Capacitor?.Plugins?.WebBundle;
      let nativeShell: 'tauri' | 'capacitor' | 'web' = 'web';
      let activeBundleSha = '';
      let activeBundlePath = '';

      if (typeof tauriInvoke === 'function') {
        nativeShell = 'tauri';
        try {
          const st = await tauriInvoke('web_bundle_status');
          activeBundleSha = String(st?.activeSha || '');
          activeBundlePath = String(st?.activePath || '');
        } catch {}
      } else if (capWebBundle?.getStatus) {
        nativeShell = 'capacitor';
        try {
          const st = await capWebBundle.getStatus();
          activeBundleSha = String(st?.activeSha || '');
          activeBundlePath = String(st?.activePath || '');
        } catch {}
      }

      const swRegistrations: DiagnosticSWEntry[] = [];
      if ('serviceWorker' in navigator && navigator.serviceWorker?.getRegistrations) {
        try {
          const regs = await navigator.serviceWorker.getRegistrations();
          for (const reg of regs) {
            swRegistrations.push({
              scope: reg.scope,
              activeScript: reg.active?.scriptURL || '',
              waitingScript: reg.waiting?.scriptURL || '',
            });
          }
        } catch {}
      }

      let cacheStorageKeys: string[] = [];
      if ('caches' in window) {
        try {
          cacheStorageKeys = await window.caches.keys();
        } catch {}
      }

      setOtaInfo({
        origin: window.location.origin,
        protocol: window.location.protocol,
        disableSW: shouldDisableServiceWorker(),
        nativeShell,
        activeBundleSha,
        activeBundlePath,
        swRegistrations,
        cacheStorageKeys,
      });

      // 2. Collect SQLite DB diagnostics
      const user = getCurrentUser();
      const tenantCode = user.tenantCode || '';
      const userId = user.userId || '';
      const nextDbs: DiagnosticDBEntry[] = [];

      const collectDb = async (
        scope: DiagnosticDBScope,
        loader: () => ReturnType<typeof LocalDBFactory.getAppDB>
      ) => {
        try {
          const db = loader();
          const diag = await db.getDiagnostics();
          nextDbs.push({
            scope,
            dbName: diag.dbName,
            platform: diag.platform,
            migrations: diag.migrations,
            tables: diag.tables,
          });
        } catch (err: any) {
          nextDbs.push({
            scope,
            dbName: scope,
            platform: 'unavailable',
            migrations: [],
            tables: [],
            error: typeof err === 'string' ? err : err?.message || 'Unavailable',
          });
        }
      };

      await collectDb('AppDB', () => LocalDBFactory.getAppDB());
      if (tenantCode) await collectDb('TenantDB', () => LocalDBFactory.getTenantDB(tenantCode));
      if (tenantCode && userId) await collectDb('UserDB', () => LocalDBFactory.getUserDB(tenantCode, userId));
      setDbEntries(nextDbs);

      // 3. Collect Media Cache stats & recent items
      try {
        const [stats, items] = await Promise.all([
          getMediaCacheStats(),
          listCachedMedia({ sortBy: 'last_accessed_at', sortDir: 'desc', limit: 50, offset: 0 }),
        ]);
        setMediaStats(stats);
        setMediaItems(items);
      } catch {
        setMediaStats({ count: 0, totalBytes: 0, driver: 'unavailable' });
        setMediaItems([]);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      void refresh();
    }
  }, [isOpen, refresh]);

  const inspectTable = useCallback(async (scope: DiagnosticDBScope, tableName: string) => {
    setIsQuerying(true);
    const start = performance.now();
    const sql = `SELECT * FROM "${tableName.replace(/"/g, '""')}" LIMIT 25`;
    try {
      const db = getDbForScope(scope);
      const rows = await db.query<Record<string, unknown>>(sql);
      setQueryResult({
        scope,
        tableName,
        sql,
        columns: rows.length > 0 ? Object.keys(rows[0]) : [],
        rows,
        durationMs: Math.round(performance.now() - start),
      });
    } catch (err: any) {
      setQueryResult({
        scope,
        tableName,
        sql,
        columns: [],
        rows: [],
        durationMs: Math.round(performance.now() - start),
        error: typeof err === 'string' ? err : err?.message || 'Query failed',
      });
    } finally {
      setIsQuerying(false);
    }
  }, []);

  const purgeServiceWorkersAndCaches = useCallback(async () => {
    if (typeof window === 'undefined') return;
    if ('serviceWorker' in navigator && navigator.serviceWorker?.getRegistrations) {
      const regs = await navigator.serviceWorker.getRegistrations().catch(() => []);
      await Promise.all(regs.map((r) => r.unregister().catch(() => false)));
    }
    if ('caches' in window) {
      const keys = await window.caches.keys().catch(() => []);
      await Promise.all(keys.map((k) => window.caches.delete(k).catch(() => false)));
    }
    await refresh();
  }, [refresh]);

  const purgeMediaCache = useCallback(async () => {
    await clearMediaCache();
    await refresh();
  }, [refresh]);

  const triggerOtaCheck = useCallback(() => {
    if (typeof window === 'undefined') return;
    window.dispatchEvent(new CustomEvent('geeksman:check-for-updates', { detail: { manual: true } }));
  }, []);

  return {
    isLoading,
    dbEntries,
    queryResult,
    isQuerying,
    mediaStats,
    mediaItems,
    otaInfo,
    refresh,
    inspectTable,
    purgeServiceWorkersAndCaches,
    purgeMediaCache,
    triggerOtaCheck,
  };
}
