/// <reference lib="webworker" />
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

interface WorkerRpcRequest {
  id: number;
  type: 'open' | 'close' | 'deleteDatabase' | 'exec';
  dbName?: string;
  sql?: string;
  bind?: unknown[];
}

let initPromise: Promise<{
  sqlite3: any;
  poolUtil: any;
}> | null = null;

const openDbs = new Map<string, any>();

async function ensurePool() {
  if (!initPromise) {
    initPromise = (async () => {
      const sqlite3 = await (sqlite3InitModule as (cfg?: Record<string, unknown>) => Promise<any>)();
      if (typeof sqlite3.installOpfsSAHPoolVfs !== 'function') {
        throw new Error('installOpfsSAHPoolVfs is not available in sqlite3');
      }
      const poolUtil = await sqlite3.installOpfsSAHPoolVfs({
        initialCapacity: 6,
      });
      return { sqlite3, poolUtil };
    })();
  }
  return initPromise;
}

function normalizePath(dbName: string): string {
  const trimmed = dbName.trim();
  return trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
}

self.onmessage = async (event: MessageEvent<WorkerRpcRequest>) => {
  const { id, type, dbName = '', sql = '', bind = [] } = event.data;
  try {
    const { sqlite3, poolUtil } = await ensurePool();
    const path = normalizePath(dbName);

    if (type === 'open') {
      if (!openDbs.has(path)) {
        const db = new poolUtil.OpfsSAHPoolDb(path);
        openDbs.set(path, db);
      }
      self.postMessage({ id, ok: true, result: { dbId: path } });
      return;
    }

    if (type === 'close') {
      const db = openDbs.get(path);
      if (db) {
        db.close();
        openDbs.delete(path);
      }
      self.postMessage({ id, ok: true, result: {} });
      return;
    }

    if (type === 'deleteDatabase') {
      const db = openDbs.get(path);
      if (db) {
        db.close();
        openDbs.delete(path);
      }
      if (typeof poolUtil.unlink === 'function') {
        try {
          poolUtil.unlink(path);
        } catch {
          // Ignore if file does not exist
        }
      }
      self.postMessage({ id, ok: true, result: {} });
      return;
    }

    if (type === 'exec') {
      let db = openDbs.get(path);
      if (!db) {
        db = new poolUtil.OpfsSAHPoolDb(path);
        openDbs.set(path, db);
      }
      const resultRows = db.exec({
        sql,
        bind: bind.length > 0 ? bind : undefined,
        rowMode: 'object',
        returnValue: 'resultRows',
      });
      const changeCount = typeof db.changes === 'function' ? db.changes() : 0;
      const lastInsertRowId =
        typeof sqlite3?.capi?.sqlite3_last_insert_rowid === 'function' && db.pointer
          ? Number(sqlite3.capi.sqlite3_last_insert_rowid(db.pointer))
          : undefined;
      self.postMessage({
        id,
        ok: true,
        result: { resultRows: resultRows || [], changeCount, lastInsertRowId },
      });
      return;
    }

    throw new Error(`Unknown worker RPC type: ${type}`);
  } catch (err: any) {
    self.postMessage({
      id,
      ok: false,
      error: err?.message || String(err),
    });
  }
};
