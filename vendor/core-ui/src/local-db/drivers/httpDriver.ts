import type { LocalDBStatement, QueryResult, RuntimePlatform, StorageDriver } from '../types';

export interface HttpSqliteConfig {
  /** Base URL of the Branch POS Node runtime, e.g. http://192.168.1.10:8089 */
  baseUrl: string;
  /** Shared node secret token (sent via X-Branch-Node-Key) or Bearer JWT */
  nodeToken?: string;
  /** Optional dynamic Bearer token getter for JWT-based auth */
  getAuthToken?: () => string | null | undefined;
}

/**
 * Browser/LAN driver that proxies SQLite operations to a Branch POS Node's
 * authenticated /local-db/* HTTP endpoints (core/desktop).
 */
export class HttpSqliteDriver implements StorageDriver {
  readonly platform: RuntimePlatform = 'http';
  private readonly baseUrl: string;
  private dbName = '';

  constructor(private readonly config: HttpSqliteConfig) {
    this.baseUrl = config.baseUrl.replace(/\/+$/, '');
  }

  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.config.nodeToken) {
      headers['X-Branch-Node-Key'] = this.config.nodeToken;
    }
    const bearer = this.config.getAuthToken?.();
    if (bearer) {
      headers.Authorization = `Bearer ${bearer}`;
    }
    return headers;
  }

  private async post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    const res = await fetch(`${this.baseUrl}/local-db${path}`, {
      method: 'POST',
      headers: this.buildHeaders(),
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error((data as { error?: string })?.error || `local-db HTTP ${res.status}`);
    }
    return data as T;
  }

  async open(dbName: string): Promise<void> {
    this.dbName = dbName;
    await this.post('/open', { dbName });
  }

  async close(): Promise<void> {
    // Persistent pools live on the Branch POS Node server.
  }

  async deleteDatabase(_dbName: string): Promise<void> {
    throw new Error('deleteDatabase is not permitted over remote Branch Node HTTP');
  }

  async execute(sql: string, params: unknown[] = []): Promise<QueryResult> {
    const res = await this.post<{ rowsAffected?: number }>('/execute', {
      dbName: this.dbName,
      sql,
      params,
    });
    return {
      rows: [],
      rowsAffected: res.rowsAffected ?? 0,
    };
  }

  async query<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    const res = await this.post<{ rows?: T[] }>('/query', {
      dbName: this.dbName,
      sql,
      params,
    });
    return Array.isArray(res.rows) ? res.rows : [];
  }

  async queryRead<T = Record<string, unknown>>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.query<T>(sql, params);
  }

  async executeTransaction(statements: LocalDBStatement[]): Promise<QueryResult[]> {
    if (statements.length === 0) return [];
    const res = await this.post<{ results?: Array<{ rowsAffected?: number }> }>('/tx', {
      dbName: this.dbName,
      statements,
    });
    return (res.results ?? []).map((r) => ({
      rows: [],
      rowsAffected: r.rowsAffected ?? 0,
    }));
  }
}
