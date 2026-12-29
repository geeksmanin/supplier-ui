import { kvDelete, kvGet, kvSet, migrateLegacyKvIndexedDB } from './kvStore';

const LEGACY_DB_NAME = 'GeeksmanErpFormDrafts';
const LEGACY_STORE_NAME = 'drafts';
const KV_NAMESPACE = 'form_drafts';

export async function migrateFormDraftsFromIDB(): Promise<void> {
  await migrateLegacyKvIndexedDB('user', KV_NAMESPACE, LEGACY_DB_NAME, LEGACY_STORE_NAME);
}

async function ensureMigrated(): Promise<void> {
  await migrateFormDraftsFromIDB();
}

export async function saveFormDraft<T = any>(key: string, data: T): Promise<void> {
  try {
    await ensureMigrated();
    await kvSet('user', KV_NAMESPACE, key, {
      data,
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('Failed to save draft to SQLite:', err);
  }
}

export async function getFormDraft<T = any>(key: string): Promise<{ data: T; updatedAt: string } | null> {
  try {
    await ensureMigrated();
    return await kvGet<{ data: T; updatedAt: string }>('user', KV_NAMESPACE, key);
  } catch (err) {
    console.warn('Failed to read draft from SQLite:', err);
    return null;
  }
}

export async function clearFormDraft(key: string): Promise<void> {
  try {
    await ensureMigrated();
    await kvDelete('user', KV_NAMESPACE, key);
  } catch (err) {
    console.warn('Failed to clear draft in SQLite:', err);
  }
}
