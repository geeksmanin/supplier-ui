import { LocalDB } from './LocalDB';
import { CapacitorSqliteDriver } from './drivers/capacitorDriver';
import { TauriSqliteDriver } from './drivers/tauriDriver';
import { WebSqliteDriver } from './drivers/webDriver';
import type { DBScope, Migration, StorageDriver } from './types';

/**
 * Factory + Singleton manager for 3-tier scoped local SQLite databases:
 * - App DB: erp_app.db (device/app-global, persists across logout)
 * - Tenant DB: erp_<tenantCode>.db (tenant-shared catalogs, branches)
 * - User DB: erp_<tenantCode>_<userId>.db (chats, notifications, outbox; deleted on logout)
 */
const UNRESOLVED_IDENTIFIERS = new Set(['', 'anon', 'default', 'null', 'undefined', 'business']);

function assertResolvedIdentifier(value: string, label: string): string {
  const clean = value.trim().toLowerCase();
  if (UNRESOLVED_IDENTIFIERS.has(clean)) {
    throw new Error(`${label} must be resolved before opening database (received "${value}")`);
  }
  return clean;
}

class LocalDBFactoryImpl {
  private instances = new Map<string, LocalDB>();
  private migrations: Record<DBScope, Map<string, Migration[]>> = {
    app: new Map(),
    tenant: new Map(),
    user: new Map(),
  };

  registerMigrations(scope: DBScope, moduleName: string, list: Migration[]): void {
    const existing = this.migrations[scope].get(moduleName) ?? [];
    this.migrations[scope].set(moduleName, [...existing, ...list]);
  }

  private createDriver(): StorageDriver {
    if (TauriSqliteDriver.isAvailable()) {
      return new TauriSqliteDriver();
    }
    if (CapacitorSqliteDriver.isAvailable()) {
      return new CapacitorSqliteDriver();
    }
    return new WebSqliteDriver();
  }

  private getOrCreate(dbName: string, scope: DBScope): LocalDB {
    let db = this.instances.get(dbName);
    if (!db) {
      db = new LocalDB(dbName, this.createDriver(), this.migrations[scope]);
      this.instances.set(dbName, db);
    }
    return db;
  }

  getAppDB(): LocalDB {
    return this.getOrCreate('erp_app.db', 'app');
  }

  getTenantDB(tenantCode: string): LocalDB {
    const clean = assertResolvedIdentifier(tenantCode, 'tenantCode');
    return this.getOrCreate(`erp_${clean}.db`, 'tenant');
  }

  getUserDB(tenantCode: string, userId: string): LocalDB {
    const cleanTenant = assertResolvedIdentifier(tenantCode, 'tenantCode');
    const cleanUser = assertResolvedIdentifier(userId, 'userId');
    return this.getOrCreate(`erp_${cleanTenant}_${cleanUser}.db`, 'user');
  }

  async closeUserDB(tenantCode: string, userId: string, deleteFiles = true): Promise<void> {
    const cleanTenant = assertResolvedIdentifier(tenantCode, 'tenantCode');
    const cleanUser = assertResolvedIdentifier(userId, 'userId');
    const dbName = `erp_${cleanTenant}_${cleanUser}.db`;
    const db = this.instances.get(dbName);
    if (db) {
      if (deleteFiles) {
        await db.delete();
      } else {
        await db.close();
      }
      this.instances.delete(dbName);
    }
  }

  async closeAll(): Promise<void> {
    for (const db of this.instances.values()) {
      await db.close().catch(() => {});
    }
    this.instances.clear();
  }
}

export const LocalDBFactory = new LocalDBFactoryImpl();
