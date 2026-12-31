import { LocalDB } from '../local-db/LocalDB';
import { LocalDBFactory } from '../local-db/LocalDBFactory';
import { ensureLocalDatabasesBooted } from '../local-db/boot';
import { registerCoreMigrations } from '../migrations';
import {
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
  resolveCurrentTenantDB,
  resolveCurrentUserDB,
} from '../local-db/legacyIdbHelper';

registerCoreMigrations();

export type KvScope = 'app' | 'tenant' | 'user';

const migratedNamespaces = new Set<string>();
const migrationInFlight = new Map<string, Promise<void>>();

export function getKvDB(scope: KvScope): LocalDB {
  registerCoreMigrations();
  if (scope === 'user') {
    return resolveCurrentUserDB() ?? resolveCurrentTenantDB() ?? LocalDBFactory.getAppDB();
  }
  if (scope === 'tenant') {
    return resolveCurrentTenantDB() ?? LocalDBFactory.getAppDB();
  }
  return LocalDBFactory.getAppDB();
}

export async function migrateLegacyKvIndexedDB(
  scope: KvScope,
  namespace: string,
  legacyDbName: string,
  legacyStoreName: string
): Promise<void> {
  const db = getKvDB(scope);
  const cacheKey = `${db.dbName}::${namespace}::${legacyDbName}`;
  if (migratedNamespaces.has(cacheKey)) return;

  const existing = migrationInFlight.get(cacheKey);
  if (existing) return existing;

  const task = (async () => {
    try {
      await ensureLocalDatabasesBooted();
      await db.ready();
      const marker = await db.query<{ value_json: string }>(
        `SELECT value_json FROM core_kv WHERE namespace = '__meta__' AND key = ? LIMIT 1`,
        [`migrated:${legacyDbName}:${namespace}`]
      );
      if (marker.length > 0) {
        migratedNamespaces.add(cacheKey);
        void deleteLegacyIndexedDB(legacyDbName);
        return;
      }

      const legacy = await readLegacyIndexedDBStores(legacyDbName, [legacyStoreName]);
      const entries = legacy?.[legacyStoreName] ?? [];

      await db.transaction(async (tx) => {
        const now = new Date().toISOString();
        for (const entry of entries) {
          const k = entry.key !== undefined ? String(entry.key) : '';
          if (!k) continue;
          await tx.execute(
            `INSERT OR REPLACE INTO core_kv (namespace, key, value_json, updated_at) VALUES (?, ?, ?, ?)`,
            [namespace, k, JSON.stringify(entry.value), now]
          );
        }
        await tx.execute(
          `INSERT OR REPLACE INTO core_kv (namespace, key, value_json, updated_at) VALUES ('__meta__', ?, '1', ?)`,
          [`migrated:${legacyDbName}:${namespace}`, now]
        );
      });

      migratedNamespaces.add(cacheKey);
      await deleteLegacyIndexedDB(legacyDbName);
    } catch (err) {
      migratedNamespaces.add(cacheKey);
      console.warn(`[kvStore] Legacy IDB migration warning for ${legacyDbName}:`, err);
    } finally {
      migrationInFlight.delete(cacheKey);
    }
  })();

  migrationInFlight.set(cacheKey, task);
  return task;
}

export async function kvSet<T = any>(
  scope: KvScope,
  namespace: string,
  key: string,
  value: T
): Promise<void> {
  const db = getKvDB(scope);
  await db.execute(
    `INSERT OR REPLACE INTO core_kv (namespace, key, value_json, updated_at) VALUES (?, ?, ?, ?)`,
    [namespace, key, JSON.stringify(value), new Date().toISOString()]
  );
}

export async function kvGet<T = any>(
  scope: KvScope,
  namespace: string,
  key: string
): Promise<T | null> {
  const db = getKvDB(scope);
  const rows = await db.query<{ value_json: string }>(
    `SELECT value_json FROM core_kv WHERE namespace = ? AND key = ? LIMIT 1`,
    [namespace, key]
  );
  if (rows.length === 0) return null;
  try {
    return JSON.parse(rows[0].value_json) as T;
  } catch {
    return null;
  }
}

export async function kvDelete(
  scope: KvScope,
  namespace: string,
  key: string
): Promise<void> {
  const db = getKvDB(scope);
  await db.execute(
    `DELETE FROM core_kv WHERE namespace = ? AND key = ?`,
    [namespace, key]
  );
}

export async function kvClearNamespace(scope: KvScope, namespace: string): Promise<void> {
  const db = getKvDB(scope);
  await db.execute(`DELETE FROM core_kv WHERE namespace = ?`, [namespace]);
}
