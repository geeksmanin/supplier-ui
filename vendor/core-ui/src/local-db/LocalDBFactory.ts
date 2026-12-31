import { LocalDB } from './LocalDB';
import { CapacitorSqliteDriver } from './drivers/capacitorDriver';
import { TauriSqliteDriver } from './drivers/tauriDriver';
import { WebSqliteDriver } from './drivers/webDriver';
import { HttpSqliteDriver, type HttpSqliteConfig } from './drivers/httpDriver';
import type { DBScope, Migration, StorageDriver } from './types';

/**
 * Factory + Singleton manager for 4-tier scoped local SQLite databases:
 * - Device DB: erp_device.db (strictly device-local; stores counter mode, node URL, token; NEVER routed over HTTP)
 * - App DB: erp_app.db (app-global, persists across logout; local or HTTP)
 * - Tenant DB: erp_<tenantCode>.db (tenant-shared catalogs, branches; local or HTTP)
 * - User DB: erp_<tenantCode>_<userId>.db (chats, notifications, outbox; deleted on logout; local or HTTP)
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
  private tenantHttpConfig: HttpSqliteConfig | null = null;
  private migrations: Record<DBScope, Map<string, Migration[]>> = {
    device: new Map(),
    app: new Map(),
    tenant: new Map(),
    user: new Map(),
  };

  /**
   * Configures optional Branch POS Node HTTP routing for the shared tenant DB scope.
   * Device DB scope ALWAYS remains strictly local to the physical device.
   */
  configureTenantHttpNode(config: HttpSqliteConfig | null): void {
    this.tenantHttpConfig = config;
    for (const [key, db] of this.instances.entries()) {
      if (
        key.startsWith('erp_') &&
        !key.endsWith('_app.db') &&
        key !== 'erp_app.db' &&
        key !== 'erp_device.db'
      ) {
        const partCount = key.split('_').length;
        if (partCount === 2) {
          void db.close();
          this.instances.delete(key);
        }
      }
    }
  }

  getTenantHttpNodeConfig(): HttpSqliteConfig | null {
    return this.tenantHttpConfig;
  }

  registerMigrations(scope: DBScope, moduleName: string, list: Migration[]): void {
    const existing = this.migrations[scope].get(moduleName) ?? [];
    this.migrations[scope].set(moduleName, [...existing, ...list]);
  }

  private createDriver(scope: DBScope): StorageDriver {
    // Device DB is strictly a property of the physical device and must NEVER be routed over HTTP.
    if (scope !== 'device' && scope === 'tenant' && this.tenantHttpConfig) {
      return new HttpSqliteDriver(this.tenantHttpConfig);
    }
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
      db = new LocalDB(dbName, this.createDriver(scope), this.migrations[scope]);
      this.instances.set(dbName, db);
    }
    return db;
  }

  /**
   * Returns the strictly device-local SQLite database (erp_device.db).
   * Always stored on the local device; never routed to a remote/LAN POS node.
   */
  getDeviceDB(): LocalDB {
    return this.getOrCreate('erp_device.db', 'device');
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
