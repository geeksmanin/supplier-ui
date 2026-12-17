import type { QueryResult, StorageDriver } from '../types';

interface TauriSqlHandle {
  execute(query: string, bindValues?: unknown[]): Promise<[number, number] | { rowsAffected: number; lastInsertId?: number }>;
  select<T>(query: string, bindValues?: unknown[]): Promise<T[]>;
  close(): Promise<boolean>;
}

interface TauriGlobal {
  __TAURI_INTERNALS__?: unknown;
  __TAURI_PLUGIN_SQL__?: {
    load(db: string): Promise<TauriSqlHandle>;
  };
}

/**
 * Tauri v2 SQLite driver using tauri-plugin-sql.
 * Maintains 1 writer connection and a read-only reader connection (PRAGMA query_only = ON).
 */
export class TauriSqliteDriver implements StorageDriver {
  readonly platform = 'tauri' as const;
  private writer: TauriSqlHandle | null = null;
  private reader: TauriSqlHandle | null = null;

  static isAvailable(): boolean {
    if (typeof window === 'undefined') return false;
    const g = window as unknown as TauriGlobal;
    return Boolean(g.__TAURI_INTERNALS__ && g.__TAURI_PLUGIN_SQL__);
  }

  async open(dbName: string): Promise<void> {
    const g = window as unknown as TauriGlobal;
    const sqlPlugin = g.__TAURI_PLUGIN_SQL__;
    if (!sqlPlugin) {
      throw new Error('Tauri SQL plugin is not available');
    }
    const dsn = `sqlite:${dbName}`;
    this.writer = await sqlPlugin.load(dsn);
    this.reader = await sqlPlugin.load(dsn);
    await this.reader.execute('PRAGMA query_only = ON');
  }

  async close(): Promise<void> {
    if (this.reader) {
      await this.reader.close().catch(() => {});
      this.reader = null;
    }
    if (this.writer) {
      await this.writer.close().catch(() => {});
      this.writer = null;
    }
  }

  async deleteDatabase(_dbName: string): Promise<void> {
    await this.close();
  }

  async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    if (!this.writer) throw new Error('Tauri writer connection not open');
    const res = await this.writer.execute(sql, params);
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
    return this.writer.select<T>(sql, params);
  }

  async queryRead<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const conn = this.reader ?? this.writer;
    if (!conn) throw new Error('Tauri reader connection not open');
    return conn.select<T>(sql, params);
  }
}
