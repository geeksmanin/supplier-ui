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
let sharedSahPoolPromiserPromise: Promise<PromiserFn> | null = null;
let useSahPool = typeof crossOriginIsolated === 'undefined' || !crossOriginIsolated;
const sharedDbPromises = new Map<string, Promise<string>>();

function createSahPoolPromiser(): Promise<PromiserFn> {
  if (!sharedSahPoolPromiserPromise) {
    sharedSahPoolPromiserPromise = Promise.resolve().then(() => {
      const worker = new Worker(new URL('./opfsSahPoolWorker.ts', import.meta.url), {
        type: 'module',
      });
      let nextId = 1;
      const pending = new Map<
        number,
        { resolve: (val: PromiserResponse) => void; reject: (err: Error) => void }
      >();

      worker.onmessage = (event: MessageEvent<{ id: number; ok: boolean; result?: any; error?: string }>) => {
        const { id, ok, result, error } = event.data;
        const waiter = pending.get(id);
        if (!waiter) return;
        pending.delete(id);
        if (ok) {
          waiter.resolve({ type: 'ok', result });
        } else {
          waiter.reject(new Error(error || 'OPFS SAHPool worker error'));
        }
      };

      worker.onerror = (err) => {
        const error = new Error(err.message || 'OPFS SAHPool worker failed');
        for (const waiter of pending.values()) {
          waiter.reject(error);
        }
        pending.clear();
      };

      return (msg: Record<string, unknown>): Promise<PromiserResponse> => {
        const id = nextId++;
        const type = String(msg.type || '');
        const args = (msg.args || {}) as Record<string, unknown>;
        const dbName = String(args.dbId || args.filename || '');
        return new Promise<PromiserResponse>((resolve, reject) => {
          pending.set(id, { resolve, reject });
          worker.postMessage({
            id,
            type,
            dbName,
            sql: args.sql,
            bind: args.bind,
          });
        });
      };
    });
  }
  return sharedSahPoolPromiserPromise;
}

function getSharedPromiser(): Promise<PromiserFn> {
  if (useSahPool) {
    return createSahPoolPromiser();
  }
  if (!sharedPromiserPromise) {
    sharedPromiserPromise = (async () => {
      try {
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
        return await Promise.race([
          createPromiser({}),
          new Promise<PromiserFn>((_, reject) =>
            setTimeout(() => reject(new Error('sqlite3Worker1Promiser initialization timed out')), 5000)
          ),
        ]);
      } catch (err) {
        // Fallback cleanly to the dedicated SAHPool worker instead of leaving a permanently rejected promise.
        useSahPool = true;
        sharedPromiserPromise = null;
        return await createSahPoolPromiser();
      }
    })();
  }
  return sharedPromiserPromise;
}

async function openLocalOpfsDb(dbName: string): Promise<string> {
  let p = sharedDbPromises.get(dbName);
  if (!p) {
    p = (async () => {
      if (!useSahPool) {
        try {
          const promiser = await getSharedPromiser();
          const res = await promiser({
            type: 'open',
            args: { filename: `file:${dbName}?vfs=opfs` },
          });
          return res.result?.dbId || '';
        } catch {
          // If standard 'opfs' VFS fails (e.g. COOP/COEP not active or access handle conflict),
          // switch to dedicated opfs-sahpool worker which installs the SAHPool VFS explicitly.
          useSahPool = true;
          sharedDbPromises.clear();
        }
      }
      const sahPromiser = await createSahPoolPromiser();
      const res = await sahPromiser({
        type: 'open',
        args: { filename: dbName },
      });
      return res.result?.dbId || dbName;
    })().catch((err) => {
      sharedDbPromises.delete(dbName);
      throw err;
    });
    sharedDbPromises.set(dbName, p);
  }
  return p;
}

async function handleLocalRpc(req: OpfsRpcRequest): Promise<unknown> {
  if (req.method === 'open') {
    await openLocalOpfsDb(req.dbName);
    return true;
  }
  if (req.method === 'deleteDatabase') {
    const existing = sharedDbPromises.get(req.dbName);
    if (existing) {
      sharedDbPromises.delete(req.dbName);
      try {
        const promiser = await getSharedPromiser();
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
  const promiser = await getSharedPromiser();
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
