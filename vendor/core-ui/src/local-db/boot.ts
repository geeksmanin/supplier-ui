import { registerCoreMigrations } from '../migrations';
import { LocalDBFactory } from './LocalDBFactory';
import { resolveCurrentTenantDB, resolveCurrentUserDB } from './legacyIdbHelper';

export interface LocalDatabaseBootOptions {
  tenantCode?: string;
  userId?: string;
}

type BootTask = () => Promise<void>;

const registeredBootTasks = new Map<string, BootTask>();
const completedBootScopes = new Set<string>();
let activeBootPromise: Promise<void> | null = null;

/**
 * Registers an idempotent initialization / legacy migration task to be executed
 * sequentially during centralized application boot (`initializeLocalDatabases`).
 */
export function registerLocalDatabaseBootTask(key: string, task: BootTask): void {
  registeredBootTasks.set(key, task);
}

/**
 * Centralized, single-flight boot initializer for local SQLite databases.
 * Opens and migrates DeviceDB, AppDB, TenantDB (when resolved), and UserDB
 * (when resolved) sequentially—mirroring backend service startup migrations—so
 * individual UI modules never race with concurrent BEGIN IMMEDIATE transactions.
 */
export async function initializeLocalDatabases(
  options: LocalDatabaseBootOptions = {}
): Promise<void> {
  const run = async () => {
    registerCoreMigrations();

    const deviceDb = LocalDBFactory.getDeviceDB();
    if (!completedBootScopes.has(deviceDb.dbName)) {
      await deviceDb.ready();
      completedBootScopes.add(deviceDb.dbName);
    }

    const appDb = LocalDBFactory.getAppDB();
    if (!completedBootScopes.has(appDb.dbName)) {
      await appDb.ready();
      completedBootScopes.add(appDb.dbName);
    }

    const tenantDb = options.tenantCode
      ? LocalDBFactory.getTenantDB(options.tenantCode)
      : resolveCurrentTenantDB();
    if (tenantDb && !completedBootScopes.has(tenantDb.dbName)) {
      await tenantDb.ready();
      completedBootScopes.add(tenantDb.dbName);
    }

    const userDb =
      options.tenantCode && options.userId
        ? LocalDBFactory.getUserDB(options.tenantCode, options.userId)
        : resolveCurrentUserDB();
    if (userDb && !completedBootScopes.has(userDb.dbName)) {
      await userDb.ready();
      completedBootScopes.add(userDb.dbName);
    }

    for (const [taskKey, task] of registeredBootTasks.entries()) {
      const scopeTag = `${taskKey}::${tenantDb?.dbName || 'app'}::${userDb?.dbName || 'anon'}`;
      if (completedBootScopes.has(scopeTag)) continue;
      try {
        await task();
      } catch (err) {
        console.warn(`[LocalDBBoot] Boot task "${taskKey}" warning:`, err);
      }
      completedBootScopes.add(scopeTag);
    }
  };

  if (activeBootPromise) {
    activeBootPromise = activeBootPromise.then(run, run);
  } else {
    activeBootPromise = run();
  }

  try {
    await activeBootPromise;
  } finally {
    activeBootPromise = null;
  }
}

/**
 * Awaits any in-flight centralized DB boot before a module accesses SQLite directly.
 */
export async function ensureLocalDatabasesBooted(): Promise<void> {
  if (activeBootPromise) {
    await activeBootPromise;
  }
}
