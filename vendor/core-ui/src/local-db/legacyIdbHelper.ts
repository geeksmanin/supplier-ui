import { LocalDB } from './LocalDB';
import { LocalDBFactory } from './LocalDBFactory';
import { getCurrentUser } from '../utils/auth';

const UNRESOLVED = new Set(['', 'anon', 'default', 'null', 'undefined', 'business']);

function isResolved(val?: string | null): val is string {
  return Boolean(val && !UNRESOLVED.has(val.trim().toLowerCase()));
}

/**
 * Resolves the current user's scoped SQLite UserDB (`erp_<tenant>_<user>.db`)
 * without throwing when logged out or before tenant/user resolution.
 */
export function resolveCurrentUserDB(): LocalDB | null {
  if (typeof window === 'undefined') return null;
  try {
    const user = getCurrentUser();
    const tenant = user?.tenantCode || localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code') || '';
    const userId = user?.userId || localStorage.getItem('user_id') || localStorage.getItem('erp_user_id') || '';
    if (!isResolved(tenant) || !isResolved(userId)) {
      return null;
    }
    return LocalDBFactory.getUserDB(tenant, userId);
  } catch {
    return null;
  }
}

/**
 * Resolves the current tenant's scoped SQLite TenantDB (`erp_<tenant>.db`),
 * or returns null when tenant is not yet resolved.
 */
export function resolveCurrentTenantDB(): LocalDB | null {
  if (typeof window === 'undefined') return null;
  try {
    const user = getCurrentUser();
    const tenant = user?.tenantCode || localStorage.getItem('tenant_code') || localStorage.getItem('workspace_code') || '';
    if (!isResolved(tenant)) {
      return null;
    }
    return LocalDBFactory.getTenantDB(tenant);
  } catch {
    return null;
  }
}

/**
 * Best-effort deletion of a legacy IndexedDB database ONLY after its data has
 * been safely migrated to SQLite.
 */
export async function deleteLegacyIndexedDB(dbName: string): Promise<void> {
  if (typeof window === 'undefined' || !window.indexedDB) return;
  try {
    if (typeof window.indexedDB.databases === 'function') {
      const dbs = await window.indexedDB.databases();
      if (!dbs.some((d) => d.name === dbName)) {
        return;
      }
    }
    await new Promise<void>((resolve) => {
      const req = window.indexedDB.deleteDatabase(dbName);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
      req.onblocked = () => resolve();
    });
  } catch {
    // Best-effort cleanup; never throw on browser privacy modes
  }
}

/**
 * Opens a legacy IndexedDB database in read-only mode WITHOUT creating it if absent,
 * and reads all records from the requested object stores.
 */
export async function readLegacyIndexedDBStores(
  dbName: string,
  storeNames: string[]
): Promise<Record<string, Array<{ key?: IDBValidKey; value: any }>> | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null;

  if (typeof window.indexedDB.databases === 'function') {
    try {
      const dbs = await window.indexedDB.databases();
      if (!dbs.some((d) => d.name === dbName)) {
        return null;
      }
    } catch {
      // Fall through to cautious open
    }
  }

  return new Promise((resolve) => {
    let abortedNewDb = false;
    try {
      const req = window.indexedDB.open(dbName);
      req.onupgradeneeded = (ev) => {
        if (ev.oldVersion === 0) {
          abortedNewDb = true;
          req.transaction?.abort();
        }
      };
      req.onerror = () => resolve(null);
      req.onsuccess = async () => {
        const idb = req.result;
        if (abortedNewDb || idb.objectStoreNames.length === 0) {
          idb.close();
          resolve(null);
          return;
        }

        const out: Record<string, Array<{ key?: IDBValidKey; value: any }>> = {};
        try {
          for (const storeName of storeNames) {
            if (!idb.objectStoreNames.contains(storeName)) {
              out[storeName] = [];
              continue;
            }
            out[storeName] = await new Promise<Array<{ key?: IDBValidKey; value: any }>>((res) => {
              try {
                const tx = idb.transaction(storeName, 'readonly');
                const store = tx.objectStore(storeName);
                const entries: Array<{ key?: IDBValidKey; value: any }> = [];
                const cursorReq = store.openCursor();
                cursorReq.onsuccess = () => {
                  const cursor = cursorReq.result;
                  if (!cursor) {
                    res(entries);
                    return;
                  }
                  entries.push({ key: cursor.key, value: cursor.value });
                  cursor.continue();
                };
                cursorReq.onerror = () => res([]);
              } catch {
                res([]);
              }
            });
          }
        } finally {
          idb.close();
        }
        resolve(out);
      };
    } catch {
      resolve(null);
    }
  });
}
