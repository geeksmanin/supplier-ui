/**
 * Local-First SQLite Storage (TenantDB) for Real-Time Live Inventory
 * Migrates legacy IndexedDB (`geeksman_inventory_db`) on first boot and deletes
 * the legacy IndexedDB only after SQLite migration succeeds.
 */
import {
  LocalDB,
  LocalDBFactory,
  deleteLegacyIndexedDB,
  readLegacyIndexedDBStores,
  resolveCurrentTenantDB,
  type Migration,
} from '@geeksman/core-ui/local-db';

export interface LiveInventoryRecord {
  key?: string; // Composite key: `${tenant_code}:${location_id}:${variant_id}:${batch_id ?? '_DEFAULT_'}`
  tenant_code: string;
  location_id: string;
  variant_id: string;
  batch_id?: number | null;
  batch_code?: string;
  passed_quantity: number; // available quantity
  failed_quantity: number; // damaged quantity
  updated_at: number; // unix epoch ms
  source: 'sse' | 'backend';
}

const LEGACY_DB_NAME = 'geeksman_inventory_db';
const LEGACY_STORE_NAME = 'live_stocks';

const LIVE_STOCKS_MIGRATIONS: Migration[] = [
  {
    version: 1,
    up: `
      CREATE TABLE IF NOT EXISTS live_stocks (
        key             TEXT PRIMARY KEY,
        tenant_code     TEXT NOT NULL,
        location_id     TEXT NOT NULL,
        variant_id      TEXT NOT NULL,
        batch_id        INTEGER,
        batch_code      TEXT NOT NULL DEFAULT '',
        passed_quantity REAL NOT NULL DEFAULT 0,
        failed_quantity REAL NOT NULL DEFAULT 0,
        updated_at      INTEGER NOT NULL,
        source          TEXT NOT NULL DEFAULT 'backend'
      );
      CREATE INDEX IF NOT EXISTS idx_live_stocks_variant ON live_stocks(variant_id);
      CREATE INDEX IF NOT EXISTS idx_live_stocks_location ON live_stocks(location_id);
      CREATE INDEX IF NOT EXISTS idx_live_stocks_tenant ON live_stocks(tenant_code);
    `,
  },
];

LocalDBFactory.registerMigrations('tenant', 'inventory_live_stocks', LIVE_STOCKS_MIGRATIONS);
LocalDBFactory.registerMigrations('app', 'inventory_live_stocks', LIVE_STOCKS_MIGRATIONS);

const migratedDbs = new Set<string>();
const migrationInFlight = new Map<string, Promise<void>>();

export function buildLiveStockKey(
  tenantCode: string,
  locationId: string,
  variantId: string,
  batchId?: number | null
): string {
  const t = tenantCode || 'default';
  const l = locationId || 'default';
  const v = variantId || 'default';
  const b = batchId !== undefined && batchId !== null ? String(batchId) : '_DEFAULT_';
  return `${t}:${l}:${v}:${b}`;
}

function getInventoryDB(tenantCode?: string): LocalDB {
  if (tenantCode && !['', 'anon', 'default', 'null', 'undefined', 'business'].includes(tenantCode.trim().toLowerCase())) {
    return LocalDBFactory.getTenantDB(tenantCode);
  }
  return resolveCurrentTenantDB() ?? LocalDBFactory.getAppDB();
}

async function ensureMigrated(db: LocalDB): Promise<void> {
  if (migratedDbs.has(db.dbName)) return;
  const existing = migrationInFlight.get(db.dbName);
  if (existing) return existing;

  const task = (async () => {
    try {
      const legacy = await readLegacyIndexedDBStores(LEGACY_DB_NAME, [LEGACY_STORE_NAME]);
      const entries = legacy?.[LEGACY_STORE_NAME] ?? [];
      if (entries.length > 0) {
        await db.transaction(async (tx) => {
          for (const entry of entries) {
            const r = entry.value as LiveInventoryRecord;
            if (!r) continue;
            const key =
              r.key || buildLiveStockKey(r.tenant_code, r.location_id, r.variant_id, r.batch_id);
            await tx.execute(
              `INSERT OR IGNORE INTO live_stocks
                (key, tenant_code, location_id, variant_id, batch_id, batch_code, passed_quantity, failed_quantity, updated_at, source)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                key,
                String(r.tenant_code || ''),
                String(r.location_id || ''),
                String(r.variant_id || ''),
                r.batch_id ?? null,
                String(r.batch_code || ''),
                Number(r.passed_quantity || 0),
                Number(r.failed_quantity || 0),
                Number(r.updated_at || Date.now()),
                r.source || 'backend',
              ]
            );
          }
        });
      }
      migratedDbs.add(db.dbName);
      if (legacy !== null) {
        await deleteLegacyIndexedDB(LEGACY_DB_NAME);
      }
    } catch (err) {
      console.warn('[inventorySQLite] Legacy IndexedDB migration warning:', err);
    } finally {
      migrationInFlight.delete(db.dbName);
    }
  })();

  migrationInFlight.set(db.dbName, task);
  return task;
}

export function resetInventoryDBCache(): void {
  migratedDbs.clear();
}

export async function openInventoryDB(): Promise<LocalDB> {
  const db = getInventoryDB();
  await ensureMigrated(db);
  return db;
}

function rowToRecord(row: any): LiveInventoryRecord {
  return {
    key: row.key,
    tenant_code: row.tenant_code,
    location_id: row.location_id,
    variant_id: row.variant_id,
    batch_id: row.batch_id ?? null,
    batch_code: row.batch_code || undefined,
    passed_quantity: Number(row.passed_quantity || 0),
    failed_quantity: Number(row.failed_quantity || 0),
    updated_at: Number(row.updated_at || 0),
    source: row.source === 'sse' ? 'sse' : 'backend',
  };
}

/**
 * Upserts a single live inventory record into SQLite (TenantDB).
 */
export async function upsertLiveStock(record: LiveInventoryRecord): Promise<void> {
  const db = getInventoryDB(record.tenant_code);
  await ensureMigrated(db);
  const key = record.key || buildLiveStockKey(record.tenant_code, record.location_id, record.variant_id, record.batch_id);
  await db.execute(
    `INSERT OR REPLACE INTO live_stocks
      (key, tenant_code, location_id, variant_id, batch_id, batch_code, passed_quantity, failed_quantity, updated_at, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      key,
      String(record.tenant_code || ''),
      String(record.location_id || ''),
      String(record.variant_id || ''),
      record.batch_id ?? null,
      String(record.batch_code || ''),
      Number(record.passed_quantity || 0),
      Number(record.failed_quantity || 0),
      Number(record.updated_at || Date.now()),
      record.source || 'backend',
    ]
  );
}

/**
 * Bulk upserts multiple live inventory records into SQLite within a single transaction.
 */
export async function bulkUpsertLiveStocks(records: LiveInventoryRecord[]): Promise<void> {
  if (!records || records.length === 0) return;
  const db = getInventoryDB(records[0]?.tenant_code);
  await ensureMigrated(db);
  await db.transaction(async (tx) => {
    for (const record of records) {
      const key =
        record.key ||
        buildLiveStockKey(record.tenant_code, record.location_id, record.variant_id, record.batch_id);
      await tx.execute(
        `INSERT OR REPLACE INTO live_stocks
          (key, tenant_code, location_id, variant_id, batch_id, batch_code, passed_quantity, failed_quantity, updated_at, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          key,
          String(record.tenant_code || ''),
          String(record.location_id || ''),
          String(record.variant_id || ''),
          record.batch_id ?? null,
          String(record.batch_code || ''),
          Number(record.passed_quantity || 0),
          Number(record.failed_quantity || 0),
          Number(record.updated_at || Date.now()),
          record.source || 'backend',
        ]
      );
    }
  });
}

/**
 * Retrieves a live inventory record by its compound attributes.
 */
export async function getLiveStock(
  tenantCode: string,
  locationId: string,
  variantId: string,
  batchId?: number | null
): Promise<LiveInventoryRecord | null> {
  const db = getInventoryDB(tenantCode);
  await ensureMigrated(db);
  const key = buildLiveStockKey(tenantCode, locationId, variantId, batchId);
  const rows = await db.query<any>(`SELECT * FROM live_stocks WHERE key = ? LIMIT 1`, [key]);
  return rows.length > 0 ? rowToRecord(rows[0]) : null;
}

/**
 * Retrieves all live inventory records for a specific variant (optionally filtered by location).
 */
export async function getLiveStocksByVariant(
  tenantCode: string,
  variantId: string,
  locationId?: string
): Promise<LiveInventoryRecord[]> {
  const db = getInventoryDB(tenantCode);
  await ensureMigrated(db);

  const clauses = ['variant_id = ?'];
  const params: unknown[] = [String(variantId)];
  if (tenantCode) {
    clauses.push('tenant_code = ?');
    params.push(tenantCode);
  }
  if (locationId) {
    clauses.push('location_id = ?');
    params.push(locationId);
  }

  const rows = await db.query<any>(
    `SELECT * FROM live_stocks WHERE ${clauses.join(' AND ')}`,
    params
  );
  return rows.map(rowToRecord);
}

/**
 * Completely clears the live_stocks SQLite table for the active tenant.
 */
export async function clearLiveInventoryCache(): Promise<void> {
  const db = getInventoryDB();
  await ensureMigrated(db);
  await db.execute(`DELETE FROM live_stocks`);
}
