/**
 * SQLite Key-Value Store for System Settings Persistence on Boot
 */
import { kvGet, kvSet, migrateLegacyKvIndexedDB } from './kvStore';

const LEGACY_DB_NAME = 'GeeksmanErpSettings';
const LEGACY_STORE_NAME = 'system_settings';
const KV_NAMESPACE = 'system_settings';

export async function migrateSettingsFromIDB(): Promise<void> {
  await migrateLegacyKvIndexedDB('tenant', KV_NAMESPACE, LEGACY_DB_NAME, LEGACY_STORE_NAME);
}

async function ensureMigrated(): Promise<void> {
  await migrateSettingsFromIDB();
}

/**
 * Save settings to SQLite (TenantDB / AppDB)
 */
export async function saveStoredSettings<T = any>(settingKey: string, data: T): Promise<void> {
  try {
    await ensureMigrated();
    await kvSet('tenant', KV_NAMESPACE, settingKey, {
      data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[SQLite] Failed to save settings:', err);
  }
}

/**
 * Retrieve cached settings from SQLite
 */
export async function getStoredSettings<T = any>(settingKey: string): Promise<T | null> {
  try {
    await ensureMigrated();
    const record = await kvGet<{ data: T; updatedAt: string }>('tenant', KV_NAMESPACE, settingKey);
    return record?.data ?? null;
  } catch (err) {
    console.warn('[SQLite] Failed to read settings:', err);
    return null;
  }
}
