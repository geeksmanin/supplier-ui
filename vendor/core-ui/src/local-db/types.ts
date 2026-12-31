export type DBScope = 'device' | 'app' | 'tenant' | 'user';

export type RuntimePlatform = 'tauri' | 'capacitor' | 'opfs' | 'indexeddb' | 'http';

export interface LocalDBStatement {
  sql: string;
  params?: unknown[];
}

export interface Migration {
  version: number;
  up: string;
}

export interface QueryResult<T = Record<string, unknown>> {
  rows: T[];
  rowsAffected?: number;
  lastInsertId?: number;
}

export interface Transaction {
  execute(sql: string, params?: unknown[]): Promise<QueryResult>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  transaction<R>(fn: (tx: Transaction) => Promise<R>): Promise<R>;
}

export interface StorageDriver {
  readonly platform: RuntimePlatform;
  open(dbName: string): Promise<void>;
  close(): Promise<void>;
  deleteDatabase(dbName: string): Promise<void>;
  execute(sql: string, params?: unknown[]): Promise<QueryResult>;
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  queryRead<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  executeTransaction?(statements: LocalDBStatement[]): Promise<QueryResult[]>;
}
