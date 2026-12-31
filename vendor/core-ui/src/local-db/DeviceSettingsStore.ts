import { LocalDBFactory } from './LocalDBFactory';
import { registerCoreMigrations } from '../migrations';

/**
 * Reads a JSON-serialized setting from the strictly device-local database (erp_device.db).
 */
export async function getDeviceSetting<T = unknown>(key: string): Promise<T | null> {
  registerCoreMigrations();
  const db = LocalDBFactory.getDeviceDB();
  const rows = await db.query<{ value: string }>(
    'SELECT value FROM device_settings WHERE key = ? LIMIT 1',
    [key]
  );
  if (!rows.length) return null;
  try {
    return JSON.parse(rows[0].value) as T;
  } catch {
    return null;
  }
}

/**
 * Persists a JSON-serialized setting into the strictly device-local database (erp_device.db).
 */
export async function setDeviceSetting<T = unknown>(key: string, value: T): Promise<void> {
  registerCoreMigrations();
  const db = LocalDBFactory.getDeviceDB();
  await db.execute(
    `INSERT INTO device_settings (key, value, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [key, JSON.stringify(value), new Date().toISOString()]
  );
}

/**
 * Removes a setting from the strictly device-local database (erp_device.db).
 */
export async function deleteDeviceSetting(key: string): Promise<void> {
  registerCoreMigrations();
  const db = LocalDBFactory.getDeviceDB();
  await db.execute('DELETE FROM device_settings WHERE key = ?', [key]);
}
