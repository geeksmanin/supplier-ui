import type { QueryResult } from '../types';
import type { OpfsWorkerBridge } from './webDriver';
import { dispatchOpfsRpc, startOpfsLeaderElection, type OpfsRpcRequest } from './opfsMultiTabCoordinator';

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

async function openLocalOpfsDb(dbName: string): Promise<string> {
  let p = sharedDbPromises.get(dbName);
  if (!p) {
    p = (async () => {
      const promiser = await getSharedPromiser();
      const vfs = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated ? 'opfs' : 'opfs-sahpool';
      const res = await promiser({
        type: 'open',
        args: { filename: `file:${dbName}?vfs=${vfs}` },
      });
      return res.result?.dbId || '';
    })().catch((err) => {
      sharedDbPromises.delete(dbName);
      throw err;
    });
    sharedDbPromises.set(dbName, p);
  }
  return p;
}

async function handleLocalRpc(req: OpfsRpcRequest): Promise<unknown> {
  const promiser = await getSharedPromiser();
  if (req.method === 'open') {
    await openLocalOpfsDb(req.dbName);
    return true;
  }
  if (req.method === 'deleteDatabase') {
    const existing = sharedDbPromises.get(req.dbName);
    if (existing) {
      sharedDbPromises.delete(req.dbName);
      try {
        const id = await existing;
        if (id) await promiser({ type: 'close', args: { dbId: id } });
      } catch {
        // Ignore close errors during delete
      }
    }
    if (typeof navigator !== 'undefined' && navigator.storage?.getDirectory) {
      await navigator.storage.getDirectory().then((root) => root.removeEntry(req.dbName, { recursive: true })).catch(() => {});
    }
    return true;
  }

  const dbId = await openLocalOpfsDb(req.dbName);
  if (req.method === 'execute') {
    const res = await promiser({
      type: 'exec',
      args: { dbId, sql: req.sql || '', bind: req.params || [] },
    });
    return {
      rows: [],
      rowsAffected: res.result?.changeCount ?? 0,
      lastInsertId: res.result?.lastInsertRowId,
    } satisfies QueryResult;
  }

  const res = await promiser({
    type: 'exec',
    args: {
      dbId,
      sql: req.sql || '',
      bind: req.params || [],
      rowMode: 'object',
      returnValue: 'resultRows',
    },
  });
  return res.result?.resultRows ?? [];
}

/**
 * Creates an OpfsWorkerBridge backed by a shared @sqlite.org/sqlite-wasm
 * sqlite3Worker1Promiser singleton and navigator.locks + BroadcastChannel
 * multi-tab leader election so all tabs share persistent OPFS SQLite cleanly.
 */
export function createOpfsWorkerBridge(): OpfsWorkerBridge {
  startOpfsLeaderElection(handleLocalRpc);
  let currentDbName = '';

  return {
    async open(dbName: string): Promise<void> {
      currentDbName = dbName;
      await dispatchOpfsRpc({ dbName, method: 'open' });
    },

    async close(): Promise<void> {
      // Leader holds shared OPFS handles for the lifetime of the tab.
    },

    async deleteDatabase(dbName: string): Promise<void> {
      await dispatchOpfsRpc({ dbName, method: 'deleteDatabase' });
    },

    async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
      return dispatchOpfsRpc<QueryResult>({
        dbName: currentDbName,
        method: 'execute',
        sql,
        params,
      });
    },

    async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
      return dispatchOpfsRpc<T[]>({
        dbName: currentDbName,
        method: 'query',
        sql,
        params,
      });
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
