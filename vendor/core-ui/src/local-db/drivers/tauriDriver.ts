import type { QueryResult, StorageDriver } from '../types';

interface TauriSqlHandle {
  execute(query: string, bindValues?: unknown[]): Promise<[number, number] | { rowsAffected: number; lastInsertId?: number }>;
  select<T>(query: string, bindValues?: unknown[]): Promise<T[]>;
  close(): Promise<boolean>;
}

interface TauriGlobal {
  __TAURI_INTERNALS__?: {
    invoke?: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
  __TAURI_PLUGIN_SQL__?: {
    load(db: string): Promise<TauriSqlHandle>;
  };
}

/**
 * Tauri v2 SQLite driver using tauri-plugin-sql.
 * Maintains a singleton handle per DSN and retries transient SQLITE_BUSY (code 5) errors.
 */
export class TauriSqliteDriver implements StorageDriver {
  readonly platform = 'tauri' as const;
  private static handleCache = new Map<string, Promise<TauriSqlHandle>>();
  private writer: TauriSqlHandle | null = null;
  private reader: TauriSqlHandle | null = null;
  private currentDsn: string | null = null;

  static isAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    const g = window as unknown as TauriGlobal;
    return Boolean(g.__TAURI_INTERNALS__ && (g.__TAURI_PLUGIN_SQL__ || typeof g.__TAURI_INTERNALS__.invoke === 'function'));
  }

  private async withBusyRetry<T>(op: () => Promise<T>): Promise<T> {
    const delays = [40, 80, 160, 320, 640];
    let lastErr: unknown;
    for (let attempt = 0; attempt <= delays.length; attempt++) {
      try {
        return await op();
      } catch (err) {
        lastErr = err;
        const msg = err instanceof Error ? err.message : String(err);
        const isLocked = msg.includes('database is locked') || msg.includes('(code: 5)') || msg.includes('SQLITE_BUSY');
        if (!isLocked || attempt === delays.length) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, delays[attempt]));
      }
    }
    throw lastErr;
  }

  private async loadHandle(dsn: string): Promise<TauriSqlHandle> {
    const existing = TauriSqliteDriver.handleCache.get(dsn);
    if (existing) {
      return existing;
    }

    const promise = (async () => {
      const g = window as unknown as TauriGlobal;
      if (g.__TAURI_PLUGIN_SQL__) {
        return g.__TAURI_PLUGIN_SQL__.load(dsn);
      }
      const invoke = g.__TAURI_INTERNALS__?.invoke;
      if (typeof invoke !== 'function') {
        throw new Error('Tauri SQL plugin is not available');
      }
      const loadedDb = await invoke<string>('plugin:sql|load', { db: dsn });
      return {
        execute: (query, values = []) => invoke<[number, number]>('plugin:sql|execute', { db: loadedDb, query, values }),
        select: <T>(query: string, values: unknown[] = []) => invoke<T[]>('plugin:sql|select', { db: loadedDb, query, values }),
        close: () => invoke<boolean>('plugin:sql|close', { db: loadedDb }),
      };
    })().catch((err) => {
      TauriSqliteDriver.handleCache.delete(dsn);
      throw err;
    });

    TauriSqliteDriver.handleCache.set(dsn, promise);
    return promise;
  }

  async open(dbName: string): Promise<void> {
    const dsn = `sqlite:${dbName}`;
    this.currentDsn = dsn;
    const handle = await this.loadHandle(dsn);
    this.writer = handle;
    this.reader = handle;
    // Enable WAL + NORMAL sync + busy_timeout so tauri-plugin-sql's internal pool
    // does not fsync on every row or immediately fail concurrent reads with SQLITE_BUSY (code: 5).
    await this.withBusyRetry(() => handle.execute('PRAGMA journal_mode = WAL')).catch(() => {});
    await this.withBusyRetry(() => handle.execute('PRAGMA synchronous = NORMAL')).catch(() => {});
    await this.withBusyRetry(() => handle.execute('PRAGMA busy_timeout = 5000')).catch(() => {});
  }

  async close(): Promise<void> {
    if (this.currentDsn) {
      TauriSqliteDriver.handleCache.delete(this.currentDsn);
      this.currentDsn = null;
    }
    if (this.reader) {
      await this.reader.close().catch(() => {});
      this.reader = null;
    }
    if (this.writer && this.writer !== this.reader) {
      await this.writer.close().catch(() => {});
    }
    this.writer = null;
  }

  async deleteDatabase(dbName: string): Promise<void> {
    if (dbName) {
      TauriSqliteDriver.handleCache.delete(`sqlite:${dbName}`);
    }
    await this.close();
  }

  async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    if (!this.writer) throw new Error('Tauri writer connection not open');
    const res = await this.withBusyRetry(() => this.writer!.execute(sql, params));
    if (Array.isArray(res)) {
      return { rows: [], rowsAffected: res[0], lastInsertId: res[1] };
    }
    return {
      rows: [],
      rowsAffected: res.rowsAffected ?? 0,
      lastInsertId: res.lastInsertId,
    };
  }

  async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    if (!this.writer) throw new Error('Tauri writer connection not open');
    return this.withBusyRetry(() => this.writer!.select<T>(sql, params));
  }

  async queryRead<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const conn = this.reader ?? this.writer;
    if (!conn) throw new Error('Tauri reader connection not open');
    return this.withBusyRetry(() => conn.select<T>(sql, params));
  }
}
