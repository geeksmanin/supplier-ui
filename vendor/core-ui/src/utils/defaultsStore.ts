import { kvClearNamespace, kvDelete, kvGet, kvSet, migrateLegacyKvIndexedDB } from './kvStore';
import { registerLocalDatabaseBootTask } from '../local-db/boot';

const LEGACY_DB_NAME = 'GeeksmanErpFormDefaults';
const LEGACY_STORE_NAME = 'form_defaults';
const KV_NAMESPACE = 'form_defaults';

export async function migrateFormDefaultsFromIDB(): Promise<void> {
  await migrateLegacyKvIndexedDB('tenant', KV_NAMESPACE, LEGACY_DB_NAME, LEGACY_STORE_NAME);
}

registerLocalDatabaseBootTask('form_defaults', migrateFormDefaultsFromIDB);

async function ensureMigrated(): Promise<void> {
  await migrateFormDefaultsFromIDB();
}

/**
 * Save form default configurations to SQLite (TenantDB / AppDB)
 */
export async function saveStoredFormDefaults<T = any>(formKey: string, data: T): Promise<void> {
  try {
    await ensureMigrated();
    await kvSet('tenant', KV_NAMESPACE, formKey, {
      data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[SQLite] Failed to save form defaults:', err);
  }
}

/**
 * Retrieve cached form default configurations from SQLite
 */
export async function getStoredFormDefaults<T = any>(formKey: string): Promise<{ data: T; updatedAt: string } | null> {
  try {
    await ensureMigrated();
    return await kvGet<{ data: T; updatedAt: string }>('tenant', KV_NAMESPACE, formKey);
  } catch (err) {
    console.warn('[SQLite] Failed to read form defaults:', err);
    return null;
  }
}

/**
 * Clear cached form defaults for a specific form_key or all form keys
 */
export async function clearStoredFormDefaults(formKey?: string): Promise<void> {
  try {
    await ensureMigrated();
    if (formKey) {
      await kvDelete('tenant', KV_NAMESPACE, formKey);
    } else {
      await kvClearNamespace('tenant', KV_NAMESPACE);
    }
  } catch (err) {
    console.warn('[SQLite] Failed to clear form defaults:', err);
  }
}
