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

let sharedPromiserPromise: Promise<PromiserFn> | null = null;
const sharedDbPromises = new Map<string, Promise<string>>();

function getSharedPromiser(): Promise<PromiserFn> {
  if (!sharedPromiserPromise) {
    sharedPromiserPromise = (async () => {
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
  return sharedPromiserPromise;
}

function isRecoverableOpfsError(err: unknown): boolean {
  const msg = typeof err === 'string'
    ? err
    : (err as { message?: string; result?: { message?: string } })?.message ||
      (err as { result?: { message?: string } })?.result?.message ||
      JSON.stringify(err || '');
  return /NoModificationAllowedError|NotFoundError|SQLITE_CANTOPEN|GetSyncHandleError|createSyncAccessHandle/i.test(
    String(msg)
  );
}

async function openDatabaseWithFallback(dbName: string): Promise<string> {
  const promiser = await getSharedPromiser();
  const vfs = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated ? 'opfs' : 'opfs-sahpool';
  try {
    const res = await promiser({
      type: 'open',
      args: { filename: `file:${dbName}?vfs=${vfs}` },
    });
    if (res.result?.dbId) return res.result.dbId;
  } catch (err) {
    if (!isRecoverableOpfsError(err)) throw err;
    console.warn(`[opfsWorkerBridge] OPFS unavailable for ${dbName} (${vfs}), falling back to :memory::`, err);
  }
  const memRes = await promiser({
    type: 'open',
    args: { filename: ':memory:' },
  });
  return memRes.result?.dbId || '';
}

/**
 * Creates an OpfsWorkerBridge backed by a shared @sqlite.org/sqlite-wasm
 * sqlite3Worker1Promiser singleton, deduplicating per-DB opens in the same tab
 * and falling back to :memory: when OPFS is locked by another tab or cleared.
 */
export function createOpfsWorkerBridge(): OpfsWorkerBridge {
  let dbId: string | undefined;
  let currentDbName = '';

  const ensureOpen = async (forceReopen = false): Promise<string> => {
    if (!currentDbName) throw new Error('Database not opened');
    if (forceReopen) {
      sharedDbPromises.delete(currentDbName);
      dbId = undefined;
    }
    if (dbId) return dbId;
    let p = sharedDbPromises.get(currentDbName);
    if (!p) {
      p = openDatabaseWithFallback(currentDbName).catch((err) => {
        sharedDbPromises.delete(currentDbName);
        throw err;
      });
      sharedDbPromises.set(currentDbName, p);
    }
    dbId = await p;
    return dbId;
  };

  const execWithRecovery = async (args: Record<string, unknown>): Promise<PromiserResponse> => {
    const promiser = await getSharedPromiser();
    const activeId = await ensureOpen();
    try {
      return await promiser({ type: 'exec', args: { ...args, dbId: activeId } });
    } catch (err) {
      if (!isRecoverableOpfsError(err)) throw err;
      const recoveredId = await ensureOpen(true);
      return await promiser({ type: 'exec', args: { ...args, dbId: recoveredId } });
    }
  };

  return {
    async open(dbName: string): Promise<void> {
      currentDbName = dbName;
      await ensureOpen();
    },

    async close(): Promise<void> {
      dbId = undefined;
    },

    async deleteDatabase(dbName: string): Promise<void> {
      const existing = sharedDbPromises.get(dbName);
      if (existing) {
        sharedDbPromises.delete(dbName);
        try {
          const id = await existing;
          const promiser = await getSharedPromiser();
          await promiser({ type: 'close', args: { dbId: id } });
        } catch {
          // Ignore close errors during delete
        }
      }
      if (currentDbName === dbName) {
        dbId = undefined;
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
      const res = await execWithRecovery({ sql, bind: params });
      return {
        rows: [],
        rowsAffected: res.result?.changeCount ?? 0,
        lastInsertId: res.result?.lastInsertRowId,
      };
    },

    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await execWithRecovery({
        sql,
        bind: params,
        rowMode: 'object',
        returnValue: 'resultRows',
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
