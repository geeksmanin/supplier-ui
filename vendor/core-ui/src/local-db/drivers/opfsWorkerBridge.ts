import type { QueryResult } from '../types';
import type { OpfsWorkerBridge } from './webDriver';

interface PromiserResponse {
  type?: string;
  result?: {
    dbId?: string;
    resultRows?: Record<string, unknown>[];
    changeCount?: number;
    lastInsertRowId?: number;
  };
}

type PromiserFn = (msg: Record<string, unknown>) => Promise<PromiserResponse>;

/**
 * Creates an OpfsWorkerBridge backed by @sqlite.org/sqlite-wasm's
 * sqlite3Worker1Promiser. Uses OPFS VFS when crossOriginIsolated is true,
 * or opfs-sahpool otherwise.
 */
export function createOpfsWorkerBridge(): OpfsWorkerBridge {
  let promiserPromise: Promise<PromiserFn> | null = null;
  let dbId: string | undefined;
  let currentDbName = '';

  const getPromiser = (): Promise<PromiserFn> => {
    if (!promiserPromise) {
      promiserPromise = (async () => {
        const mod = await import('@sqlite.org/sqlite-wasm');
        const factory = (mod as unknown as {
          sqlite3Worker1Promiser?: ((cfg?: Record<string, unknown>) => Promise<PromiserFn>) & {
            v2?: (cfg?: Record<string, unknown>) => Promise<PromiserFn>;
          };
        }).sqlite3Worker1Promiser;
        const createPromiser = typeof factory?.v2 === 'function' ? factory.v2 : factory;
        if (typeof createPromiser !== 'function') {
          throw new Error('sqlite3Worker1Promiser is not available');
        }
        return createPromiser({});
      })();
    }
    return promiserPromise;
  };

  return {
    async open(dbName: string): Promise<void> {
      currentDbName = dbName;
      const promiser = await getPromiser();
      const vfs = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated ? 'opfs' : 'opfs-sahpool';
      const res = await promiser({
        type: 'open',
        args: { filename: `file:${dbName}?vfs=${vfs}` },
      });
      dbId = res.result?.dbId;
    },

    async close(): Promise<void> {
      if (!dbId) return;
      const promiser = await getPromiser();
      await promiser({ type: 'close', args: { dbId } });
      dbId = undefined;
    },

    async deleteDatabase(dbName: string): Promise<void> {
      if (dbId && currentDbName === dbName) {
        await this.close();
      }
      if (typeof navigator !== 'undefined' && navigator.storage?.getDirectory) {
        try {
          const root = await navigator.storage.getDirectory();
          await root.removeEntry(dbName, { recursive: true }).catch(() => {});
        } catch {
          // Ignore if entry does not exist
        }
      }
    },

    async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
      const promiser = await getPromiser();
      const res = await promiser({
        type: 'exec',
        args: {
          dbId,
          sql,
          bind: params,
        },
      });
      return {
        rows: [],
        rowsAffected: res.result?.changeCount ?? 0,
        lastInsertId: res.result?.lastInsertRowId,
      };
    },

    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const promiser = await getPromiser();
      const res = await promiser({
        type: 'exec',
        args: {
          dbId,
          sql,
          bind: params,
          rowMode: 'object',
          returnValue: 'resultRows',
        },
      });
      return (res.result?.resultRows as T[]) ?? [];
    },
  };
}

/**
 * Registers the OPFS SQLite bridge on globalThis.__GEEKSMAN_OPFS_SQLITE_BRIDGE__
 * when running in an OPFS-capable browser environment.
 */
export function registerOpfsSqliteBridge(): boolean {
  if (
    typeof window === 'undefined' ||
    typeof Worker === 'undefined' ||
    typeof navigator === 'undefined' ||
    !navigator.storage ||
    typeof navigator.storage.getDirectory !== 'function'
  ) {
    return false;
  }
  const g = globalThis as unknown as { __GEEKSMAN_OPFS_SQLITE_BRIDGE__?: () => OpfsWorkerBridge };
  if (typeof g.__GEEKSMAN_OPFS_SQLITE_BRIDGE__ !== 'function') {
    g.__GEEKSMAN_OPFS_SQLITE_BRIDGE__ = createOpfsWorkerBridge;
  }
  return true;
}
