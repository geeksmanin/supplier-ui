import type { QueryResult, StorageDriver } from '../types';

interface CapacitorSQLitePlugin {
  createConnection(opts: {
    database: string;
    version?: number;
    encrypted?: boolean;
    mode?: string;
    readonly?: boolean;
  }): Promise<void>;
  open(opts: { database: string; readonly?: boolean }): Promise<void>;
  close(opts: { database: string; readonly?: boolean }): Promise<void>;
  closeConnection?(opts: { database: string; readonly?: boolean }): Promise<void>;
  deleteDatabase(opts: { database: string }): Promise<void>;
  run(opts: { database: string; statement: string; values?: unknown[]; transaction?: boolean }): Promise<{
    changes?: { changes?: number; lastId?: number };
  }>;
  beginTransaction(opts: { database: string }): Promise<unknown>;
  commitTransaction(opts: { database: string }): Promise<unknown>;
  rollbackTransaction(opts: { database: string }): Promise<unknown>;
  query(opts: { database: string; statement: string; values?: unknown[]; readonly?: boolean }): Promise<{
    values?: unknown[];
  }>;
}

interface CapacitorGlobal {
  Capacitor?: {
    isNativePlatform?: () => boolean;
    Plugins?: {
      CapacitorSQLite?: CapacitorSQLitePlugin;
    };
  };
}

/**
 * Capacitor SQLite driver for Android/iOS APKs.
 * Opens a writer connection and a read-only reader connection.
 */
export class CapacitorSqliteDriver implements StorageDriver {
  readonly platform = 'capacitor' as const;
  private dbName = '';
  private inTransaction = false;

  static isAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    const g = window as unknown as CapacitorGlobal;
    return Boolean(
      g.Capacitor?.isNativePlatform?.() && g.Capacitor?.Plugins?.CapacitorSQLite
    );
  }

  private get plugin(): CapacitorSQLitePlugin {
    const p = (window as unknown as CapacitorGlobal).Capacitor?.Plugins?.CapacitorSQLite;
    if (!p) throw new Error('CapacitorSQLite plugin not available');
    return p;
  }

  async open(dbName: string): Promise<void> {
    this.dbName = dbName.replace(/\.db$/, '');
    await this.plugin.close({ database: this.dbName, readonly: false }).catch(() => {});
    if (typeof this.plugin.closeConnection === 'function') {
      await this.plugin.closeConnection({ database: this.dbName, readonly: false }).catch(() => {});
    }
    try {
      await this.plugin.createConnection({
        database: this.dbName,
        version: 1,
        encrypted: false,
        mode: 'no-encryption',
        readonly: false,
      });
    } catch (err) {
      if (!String(err).toLowerCase().includes('already exists')) {
        throw err;
      }
    }
    try {
      await this.plugin.open({ database: this.dbName, readonly: false });
    } catch (err) {
      if (!String(err).toLowerCase().includes('already open')) {
        throw err;
      }
    }
  }

  async close(): Promise<void> {
    if (!this.dbName) return;
    await this.plugin.close({ database: this.dbName, readonly: false }).catch(() => {});
  }

  async deleteDatabase(dbName: string): Promise<void> {
    const clean = dbName.replace(/\.db$/, '');
    await this.close();
    await this.plugin.deleteDatabase({ database: clean }).catch(() => {});
  }

  async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    if (/^\s*BEGIN\b/i.test(sql)) {
      await this.plugin.beginTransaction({ database: this.dbName });
      this.inTransaction = true;
      return { rows: [], rowsAffected: 0 };
    }
    if (/^\s*COMMIT\b/i.test(sql)) {
      this.inTransaction = false;
      await this.plugin.commitTransaction({ database: this.dbName });
      return { rows: [], rowsAffected: 0 };
    }
    if (/^\s*ROLLBACK\b/i.test(sql)) {
      this.inTransaction = false;
      await this.plugin.rollbackTransaction({ database: this.dbName }).catch(() => {});
      return { rows: [], rowsAffected: 0 };
    }
    if (/^\s*(PRAGMA|SELECT|WITH|EXPLAIN)\b/i.test(sql)) {
      const rows = await this.query(sql, params);
      return { rows, rowsAffected: 0 };
    }
    const res = await this.plugin.run({
      database: this.dbName,
      statement: sql,
      values: params,
      transaction: !this.inTransaction,
    });
    return {
      rows: [],
      rowsAffected: res.changes?.changes ?? 0,
      lastInsertId: res.changes?.lastId,
    };
  }

  async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const res = await this.plugin.query({
      database: this.dbName,
      statement: sql,
      values: params,
      readonly: false,
    });
    return (res.values ?? []) as T[];
  }

  async queryRead<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.query<T>(sql, params);
  }
}
