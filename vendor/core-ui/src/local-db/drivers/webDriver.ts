import type { QueryResult, RuntimePlatform, StorageDriver } from '../types';
import { registerOpfsSqliteBridge } from './opfsWorkerBridge';

export interface OpfsWorkerBridge {
  open(dbName: string): Promise<void>;
  close(): Promise<void>;
  deleteDatabase(dbName: string): Promise<void>;
  execute(sql: string, params?: unknown[]): Promise<QueryResult>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

interface GlobalWithOpfs {
  __GEEKSMAN_OPFS_SQLITE_BRIDGE__?: () => OpfsWorkerBridge;
}

/**
 * Browser driver: uses OPFS SQLite SharedWorker bridge when registered,
 * otherwise falls back to an IndexedDB-backed local store so web builds
 * and tests run without requiring COOP/COEP or WASM assets.
 */
export class WebSqliteDriver implements StorageDriver {
  readonly platform: RuntimePlatform;
  private bridge: OpfsWorkerBridge | null = null;
  private dbName = '';

  constructor() {
    registerOpfsSqliteBridge();
    const g = (typeof globalThis !== 'undefined' ? globalThis : {}) as GlobalWithOpfs;
    if (typeof g.__GEEKSMAN_OPFS_SQLITE_BRIDGE__ === 'function') {
      this.bridge = g.__GEEKSMAN_OPFS_SQLITE_BRIDGE__();
      this.platform = 'opfs';
    } else {
      this.platform = 'indexeddb';
    }
  }

  async open(dbName: string): Promise<void> {
    this.dbName = dbName;
    if (this.bridge) {
      await this.bridge.open(dbName);
    }
  }

  async close(): Promise<void> {
    if (this.bridge) {
      await this.bridge.close();
    }
  }

  async deleteDatabase(dbName: string): Promise<void> {
    if (this.bridge) {
      await this.bridge.deleteDatabase(dbName);
      return;
    }
    if (typeof window !== 'undefined' && window.indexedDB) {
      await new Promise<void>((resolve) => {
        const req = window.indexedDB.deleteDatabase(dbName);
        req.onsuccess = () => resolve();
        req.onerror = () => resolve();
        req.onblocked = () => resolve();
      });
    }
  }

  async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    if (this.bridge) {
      return this.bridge.execute(sql, params);
    }
    // No-op SQL execution in IndexedDB fallback mode; callers use high-level stores.
    return { rows: [], rowsAffected: 0 };
  }

  async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    if (this.bridge) {
      return this.bridge.query<T>(sql, params);
    }
    return [];
  }

  async queryRead<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.query<T>(sql, params);
  }
}
