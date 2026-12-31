import { useState, useCallback, useEffect } from 'react';
import { LocalDBFactory, getCurrentUser } from '@geeksman/core-ui';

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

export function useDatabaseExplorer() {
  const [entries, setEntries] = useState<DBExplorerEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [queryResult, setQueryResult] = useState<DBQueryResult | null>(null);
  const [isQuerying, setIsQuerying] = useState(false);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    try {
      const user = getCurrentUser();
      const tenantCode = user.tenantCode || '';
      const userId = user.userId || '';
      const results: DBExplorerEntry[] = [];

      const collect = async (
        scope: DBScope,
        loader: () => ReturnType<typeof LocalDBFactory.getAppDB>
      ) => {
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
        } catch (err: any) {
          let msg = 'Unable to inspect database';
          if (typeof err === 'string') {
            msg = err;
          } else if (err?.result?.message) {
            msg = String(err.result.message);
          } else if (err?.message) {
            msg = String(err.message);
          } else if (err && typeof err === 'object') {
            try {
              msg = JSON.stringify(err);
            } catch {
              msg = String(err);
            }
          } else if (err != null) {
            msg = String(err);
          }
          results.push({
            scope,
            dbName: scope,
            platform: 'unavailable',
            migrations: [],
            tables: [],
            error: msg,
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
      setIsLoading(false);
    }
  }, []);

  const inspectTable = useCallback(async (scope: DBScope, tableName: string, limit = 25, offset = 0) => {
    const safeName = tableName.replace(/"/g, '""');
    const sql = `SELECT * FROM "${safeName}" LIMIT ${limit} OFFSET ${offset}`;
    setIsQuerying(true);
    const t0 = performance.now();
    try {
      const db = getDbForScope(scope);
      const rows = await db.query<Record<string, unknown>>(sql);
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      setQueryResult({
        scope,
        tableName,
        sql,
        columns,
        rows,
        durationMs: Math.round(performance.now() - t0),
      });
    } catch (err: any) {
      setQueryResult({
        scope,
        tableName,
        sql,
        columns: [],
        rows: [],
        durationMs: Math.round(performance.now() - t0),
        error: err?.message || 'Failed to query table',
      });
    } finally {
      setIsQuerying(false);
    }
  }, []);

  const runSql = useCallback(async (scope: DBScope, sql: string) => {
    const trimmed = sql.trim();
    if (!trimmed) return;
    setIsQuerying(true);
    const t0 = performance.now();
    try {
      const db = getDbForScope(scope);
      const rows = await db.query<Record<string, unknown>>(trimmed);
      const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
      setQueryResult({
        scope,
        sql: trimmed,
        columns,
        rows,
        durationMs: Math.round(performance.now() - t0),
      });
    } catch (err: any) {
      setQueryResult({
        scope,
        sql: trimmed,
        columns: [],
        rows: [],
        durationMs: Math.round(performance.now() - t0),
        error: err?.message || 'SQL execution failed',
      });
    } finally {
      setIsQuerying(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return { entries, isLoading, refresh, queryResult, isQuerying, inspectTable, runSql };
}
