import type { LocalDB } from './LocalDB';
import type { Transaction } from './types';

export interface RepositoryExecutor {
  execute(sql: string, params?: unknown[]): Promise<unknown>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

/**
 * Lightweight base repository for @geeksman/core-ui/local-db.
 * Keeps raw SQL out of React hooks/components and supports composing
 * multiple repositories inside a single db.transaction(tx => ...) via withTx(tx).
 */
export class BaseRepository<T extends Record<string, unknown>> {
  constructor(
    protected readonly getDB: () => LocalDB,
    protected readonly tableName: string,
    protected readonly primaryKey = 'id',
    protected readonly tx?: Transaction
  ) {}

  protected get executor(): RepositoryExecutor {
    return this.tx ?? this.getDB();
  }

  /**
   * Returns a repository bound to an active Transaction (like passing ctx in Go).
   */
  withTx(tx?: Transaction): this {
    if (!tx) return this;
    const Ctor = this.constructor as new (
      getDB: () => LocalDB,
      tableName: string,
      primaryKey: string,
      tx?: Transaction
    ) => this;
    return new Ctor(this.getDB, this.tableName, this.primaryKey, tx);
  }

  async findById(id: string | number): Promise<T | null> {
    const rows = await this.executor.query<T>(
      `SELECT * FROM ${this.tableName} WHERE ${this.primaryKey} = ? LIMIT 1`,
      [id]
    );
    return rows[0] ?? null;
  }

  async findAll(limit = 100, offset = 0): Promise<T[]> {
    return this.executor.query<T>(
      `SELECT * FROM ${this.tableName} LIMIT ? OFFSET ?`,
      [limit, offset]
    );
  }

  async findWhere(
    filters: Partial<T>,
    opts?: { orderBy?: string; orderDir?: 'ASC' | 'DESC'; limit?: number; offset?: number }
  ): Promise<T[]> {
    const entries = Object.entries(filters).filter(([, v]) => v !== undefined);
    const whereSql =
      entries.length > 0
        ? `WHERE ${entries.map(([k]) => `${k} = ?`).join(' AND ')}`
        : '';
    const orderSql = opts?.orderBy
      ? `ORDER BY ${opts.orderBy} ${opts.orderDir ?? 'ASC'}`
      : '';
    const limitSql = opts?.limit !== undefined ? `LIMIT ${Number(opts.limit)}` : '';
    const offsetSql = opts?.offset !== undefined ? `OFFSET ${Number(opts.offset)}` : '';
    const sql = [`SELECT * FROM ${this.tableName}`, whereSql, orderSql, limitSql, offsetSql]
      .filter(Boolean)
      .join(' ');
    return this.executor.query<T>(
      sql,
      entries.map(([, v]) => v)
    );
  }

  async upsert(row: T): Promise<void> {
    const keys = Object.keys(row);
    if (keys.length === 0) return;
    const cols = keys.join(', ');
    const placeholders = keys.map(() => '?').join(', ');
    const updates = keys
      .filter((k) => k !== this.primaryKey)
      .map((k) => `${k} = excluded.${k}`)
      .join(', ');

    const sql = updates
      ? `INSERT INTO ${this.tableName} (${cols}) VALUES (${placeholders}) ON CONFLICT(${this.primaryKey}) DO UPDATE SET ${updates}`
      : `INSERT OR IGNORE INTO ${this.tableName} (${cols}) VALUES (${placeholders})`;

    await this.executor.execute(
      sql,
      keys.map((k) => row[k])
    );
  }

  async deleteById(id: string | number): Promise<void> {
    await this.executor.execute(
      `DELETE FROM ${this.tableName} WHERE ${this.primaryKey} = ?`,
      [id]
    );
  }
}
