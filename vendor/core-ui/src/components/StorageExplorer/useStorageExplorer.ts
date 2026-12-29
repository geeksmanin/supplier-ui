import { useState, useCallback, useEffect } from 'react';
import { LocalDBFactory } from '../../local-db/LocalDBFactory';
import { getCurrentUser } from '../../utils/auth';
import {
  clearMediaCache,
  getMediaCacheStats,
  listCachedMedia,
  listCachedMediaFolders,
  removeCachedMedia,
  type CachedMediaEntry,
  type CachedMediaFolder,
} from '../../utils/mediaCache';

export type DBScope = 'AppDB' | 'TenantDB' | 'UserDB';

export interface DBExplorerEntry {
  scope: DBScope;
  dbName: string;
  platform: string;
  migrations: Array<{ module: string; version: number; applied_at: string }>;
  tables: Array<{ name: string; rowCount: number }>;
  error?: string;
}

export interface DBQueryResult {
  scope: DBScope;
  tableName?: string;
  sql: string;
  columns: string[];
  rows: Record<string, unknown>[];
  durationMs: number;
  error?: string;
}

function getDbForScope(scope: DBScope) {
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
 * Shared hook powering the SQLite Database & Media Cache Explorer across ERP, POS, and Samwad.
 */
export function useStorageExplorer() {
  const [entries, setEntries] = useState<DBExplorerEntry[]>([]);
  const [isLoadingDB, setIsLoadingDB] = useState(false);
  const [queryResult, setQueryResult] = useState<DBQueryResult | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  const [currentFolder, setCurrentFolder] = useState('');
  const [folders, setFolders] = useState<CachedMediaFolder[]>([]);
  const [mediaItems, setMediaItems] = useState<CachedMediaEntry[]>([]);
  const [mediaStats, setMediaStats] = useState<{ count: number; totalBytes: number; driver: string }>({
    count: 0,
    totalBytes: 0,
    driver: 'opfs',
  });
  const [mediaSearch, setMediaSearch] = useState('');
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);

  const refreshDB = useCallback(async () => {
    setIsLoadingDB(true);
    try {
      const user = getCurrentUser();
      const tenantCode = user.tenantCode || '';
      const userId = user.userId || '';
      const results: DBExplorerEntry[] = [];

      const collect = async (scope: DBScope, loader: () => ReturnType<typeof LocalDBFactory.getAppDB>) => {
        try {
          const db = loader();
          const diag = await db.getDiagnostics();
          results.push({
            scope,
            dbName: diag.dbName,
            platform: diag.platform,
            migrations: diag.migrations,
            tables: diag.tables,
          });
        } catch (err) {
          results.push({
            scope,
            dbName: scope,
            platform: 'unknown',
            migrations: [],
            tables: [],
            error: err instanceof Error ? err.message : String(err),
          });
        }
      };

      await collect('AppDB', () => LocalDBFactory.getAppDB());
      if (tenantCode) {
        await collect('TenantDB', () => LocalDBFactory.getTenantDB(tenantCode));
      }
      if (tenantCode && userId) {
        await collect('UserDB', () => LocalDBFactory.getUserDB(tenantCode, userId));
      }
      setEntries(results);
    } finally {
      setIsLoadingDB(false);
    }
  }, []);

  const runSql = useCallback(async (scope: DBScope, sql: string, tableName?: string) => {
    const trimmed = sql.trim();
    if (!trimmed) return;
    setIsQuerying(true);
    const t0 = performance.now();
    try {
      const db = getDbForScope(scope);
      const rows = (await db.query<Record<string, unknown>>(trimmed)) || [];
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      setQueryResult({
        scope,
        tableName,
        sql: trimmed,
        columns,
        rows,
        durationMs: Math.round(performance.now() - t0),
      });
    } catch (err) {
      setQueryResult({
        scope,
        tableName,
        sql: trimmed,
        columns: [],
        rows: [],
        durationMs: Math.round(performance.now() - t0),
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsQuerying(false);
    }
  }, []);

  const inspectTable = useCallback(
    (scope: DBScope, tableName: string) => {
      const safe = tableName.replace(/"/g, '""');
      return runSql(scope, `SELECT * FROM "${safe}" LIMIT 50`, tableName);
    },
    [runSql]
  );

  const refreshMedia = useCallback(async () => {
    setIsLoadingMedia(true);
    try {
      const q = mediaSearch.trim();
      const [stats, folderList, rows] = await Promise.all([
        getMediaCacheStats(),
        q ? Promise.resolve([]) : listCachedMediaFolders(currentFolder),
        listCachedMedia({
          folderPath: q ? undefined : currentFolder,
          limit: 100,
          offset: 0,
        }),
      ]);
      setMediaStats(stats);
      setFolders(folderList);
      setMediaItems(rows);
    } catch {
      setFolders([]);
      setMediaItems([]);
    } finally {
      setIsLoadingMedia(false);
    }
  }, [currentFolder, mediaSearch]);

  const deleteMedia = useCallback(
    async (localPath: string) => {
      await removeCachedMedia(localPath);
      await refreshMedia();
    },
    [refreshMedia]
  );

  const clearAllMedia = useCallback(async () => {
    await clearMediaCache();
    setCurrentFolder('');
    await refreshMedia();
  }, [refreshMedia]);

  useEffect(() => {
    refreshDB();
  }, [refreshDB]);

  useEffect(() => {
    refreshMedia();
  }, [refreshMedia]);

  return {
    entries,
    isLoadingDB,
    queryResult,
    isQuerying,
    refreshDB,
    runSql,
    inspectTable,
    currentFolder,
    setCurrentFolder,
    folders,
    mediaItems,
    mediaStats,
    mediaSearch,
    setMediaSearch,
    isLoadingMedia,
    refreshMedia,
    deleteMedia,
    clearAllMedia,
  };
}
