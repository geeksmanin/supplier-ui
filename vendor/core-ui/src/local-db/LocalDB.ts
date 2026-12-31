import { Migrator } from './Migrator';
import type { Migration, QueryResult, RuntimePlatform, StorageDriver, Transaction } from './types';

const WAL_PRAGMAS = [
  'PRAGMA journal_mode = WAL',
  'PRAGMA busy_timeout = 5000',
  'PRAGMA synchronous = NORMAL',
  'PRAGMA foreign_keys = ON',
];

// Shared process-wide write queue so multiple LocalDB instances sharing the same
// underlying SQLite worker (e.g. AppDB, TenantDB, UserDB) never interleave BEGIN IMMEDIATE.
let globalSqlWriteQueue: Promise<void> = Promise.resolve();

/**
 * LocalDB wraps a StorageDriver with:
 * - Single-flight openPromise (runs WAL pragmas + modular migrations once)
 * - Connection-level writeLock mutex (single writer, concurrent readers)
 * - GORM-style transaction(fn) with BEGIN IMMEDIATE and nested SAVEPOINTs
 */
export class LocalDB {
  readonly dbName: string;
  private driver: StorageDriver;
  private readyPromise: Promise<void> | null = null;
  private writeQueue: Promise<void> = Promise.resolve();
  private savepointSeq = 0;

  constructor(
    dbName: string,
    driver: StorageDriver,
    private migrations: Map<string, Migration[]>
  ) {
    this.dbName = dbName;
    this.driver = driver;
  }

  get platform(): RuntimePlatform {
    return this.driver.platform;
  }

  /**
   * Ensures the database is open, WAL is enabled, and all registered migrations
   * have been applied. Safe to call concurrently; executes once per connection.
   */
  async ready(): Promise<void> {
    if (!this.readyPromise) {
      this.readyPromise = this.init().catch((err) => {
        this.readyPromise = null;
        throw err;
      });
    }
    return this.readyPromise;
  }

  private async init(): Promise<void> {
    await this.driver.open(this.dbName);
    if (this.driver.platform !== 'indexeddb') {
      await this.withWriteLock(async () => {
        for (const pragma of WAL_PRAGMAS) {
          await this.driver.execute(pragma);
        }
        await this.runRawTransaction(async (tx) => {
          await Migrator.run(tx, this.migrations);
        });
      });
    }
  }

  private async withWriteLock<R>(fn: () => Promise<R>): Promise<R> {
    let releaseLocal!: () => void;
    const nextLocal = new Promise<void>((resolve) => {
      releaseLocal = resolve;
    });
    const prevLocal = this.writeQueue;
    this.writeQueue = nextLocal;
    await prevLocal;

    let releaseGlobal!: () => void;
    const nextGlobal = new Promise<void>((resolve) => {
      releaseGlobal = resolve;
    });
    const prevGlobal = globalSqlWriteQueue;
    globalSqlWriteQueue = nextGlobal;
    await prevGlobal;

    try {
      if (
        this.driver.platform === 'opfs' &&
        typeof navigator !== 'undefined' &&
        navigator.locks?.request
      ) {
        return await navigator.locks.request(
          'geeksman-sqlite-tx',
          { mode: 'exclusive' },
          () => fn()
        );
      }
      return await fn();
    } finally {
      releaseGlobal();
      releaseLocal();
    }
  }

  private async runRawTransaction<R>(fn: (tx: Transaction) => Promise<R>): Promise<R> {
    if (this.driver.platform === 'http' && this.driver.executeTransaction) {
      return this.runHttpTransaction(fn);
    }
    const useSqlTx = this.driver.platform !== 'indexeddb' && this.driver.platform !== 'tauri';
    if (useSqlTx) {
      await this.driver.execute('BEGIN IMMEDIATE');
    }
    const tx: Transaction = {
      execute: (sql, params) => this.driver.execute(sql, params),
      query: <T = Record<string, unknown>>(sql: string, params?: unknown[]) =>
        this.driver.query<T>(sql, params),
      transaction: <NR>(nestedFn: (nestedTx: Transaction) => Promise<NR>) =>
        this.runSavepoint(nestedFn, tx),
    };
    try {
      const result = await fn(tx);
      if (useSqlTx) {
        await this.driver.execute('COMMIT');
      }
      return result;
    } catch (err) {
      if (useSqlTx) {
        await this.driver.execute('ROLLBACK').catch(() => {});
      }
      throw err;
    }
  }

  private async runHttpTransaction<R>(fn: (tx: Transaction) => Promise<R>): Promise<R> {
    const queued: Array<{ sql: string; params?: unknown[] }> = [];
    let usedDirectIO = false;

    const flushQueued = async () => {
      if (queued.length > 0 && this.driver.executeTransaction) {
        await this.driver.executeTransaction(queued.splice(0, queued.length));
      }
    };

    const tx: Transaction = {
      execute: async (sql, params) => {
        if (usedDirectIO) {
          return this.driver.execute(sql, params);
        }
        queued.push({ sql, params });
        return { rows: [], rowsAffected: 0 };
      },
      query: async <T = Record<string, unknown>>(sql: string, params?: unknown[]) => {
        usedDirectIO = true;
        await flushQueued();
        return this.driver.query<T>(sql, params);
      },
      transaction: async <NR>(nestedFn: (nestedTx: Transaction) => Promise<NR>) => nestedFn(tx),
    };

    const result = await fn(tx);
    await flushQueued();
    return result;
  }

  private async runSavepoint<R>(
    fn: (tx: Transaction) => Promise<R>,
    parentTx: Transaction
  ): Promise<R> {
    const useSqlTx = this.driver.platform !== 'indexeddb' && this.driver.platform !== 'tauri';
    const sp = `sp_${++this.savepointSeq}`;
    if (useSqlTx) {
      await this.driver.execute(`SAVEPOINT ${sp}`);
    }
    try {
      const result = await fn(parentTx);
      if (useSqlTx) {
        await this.driver.execute(`RELEASE SAVEPOINT ${sp}`);
      }
      return result;
    } catch (err) {
      if (useSqlTx) {
        await this.driver.execute(`ROLLBACK TO SAVEPOINT ${sp}`).catch(() => {});
      }
      throw err;
    }
  }

  /**
   * Executes a write statement serialized through the connection-level writeLock.
   */
  async execute(sql: string, params?: unknown[]): Promise<QueryResult> {
    await this.ready();
    return this.withWriteLock(() => this.driver.execute(sql, params));
  }

  /**
   * Executes a read query concurrently against the reader connection/pool.
   */
  async query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]> {
    await this.ready();
    return this.driver.queryRead<T>(sql, params);
  }

  /**
   * Runs a GORM-style atomic transaction serialized through the connection-level writeLock.
   */
  async transaction<R>(fn: (tx: Transaction) => Promise<R>): Promise<R> {
    await this.ready();
    return this.withWriteLock(() => this.runRawTransaction(fn));
  }

  async close(): Promise<void> {
    await this.driver.close();
    this.readyPromise = null;
  }

  async delete(): Promise<void> {
    await this.driver.deleteDatabase(this.dbName);
    this.readyPromise = null;
  }

  /**
   * Returns diagnostics (platform, applied migrations, and table row counts)
   * for the Settings / Version local database explorer.
   */
  async getDiagnostics(): Promise<{
    dbName: string;
    platform: RuntimePlatform;
    migrations: Array<{ module: string; version: number; applied_at: string }>;
    tables: Array<{ name: string; rowCount: number }>;
  }> {
    await this.ready();
    if (this.driver.platform === 'indexeddb') {
      return { dbName: this.dbName, platform: this.driver.platform, migrations: [], tables: [] };
    }
    const migrations = await this.query<{ module: string; version: number; applied_at: string }>(
      'SELECT module, version, applied_at FROM _migrations ORDER BY module, version'
    );
    const tableRows = await this.query<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
    );
    const tables: Array<{ name: string; rowCount: number }> = [];
    for (const t of tableRows) {
      const countRows = await this.query<{ cnt: number }>(`SELECT COUNT(*) AS cnt FROM ${t.name}`);
      tables.push({ name: t.name, rowCount: Number(countRows[0]?.cnt ?? 0) });
    }
    return { dbName: this.dbName, platform: this.driver.platform, migrations, tables };
  }
}
